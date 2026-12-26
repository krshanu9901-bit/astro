import { timingSafeEqual } from 'node:crypto';
import { findLocalPlaces } from './places.js';
import { NAKSHATRAS, ZODIAC_SIGNS } from './src/astrology.js';

const WINDOW_MS = 60_000;
const MAX_BODY_BYTES = 16_000;
const requestCounts = new Map();
const DEFAULT_AI_URL = 'https://api.openai.com/v1/chat/completions';
const VALID_SIGN_LABELS = new Set(ZODIAC_SIGNS.map(({ name, sanskrit }) => `${name} (${sanskrit})`));
const VALID_NAKSHATRA_LABELS = new Set(
  NAKSHATRAS.flatMap((name) => [1, 2, 3, 4].map((pada) => `${name}, pada ${pada}`)),
);
const REMEDY_CATALOG = [
  'Drishti Kavach — 7-Day Agarbatti Shield, ₹349. Hand-rolled personal-protection ritual.',
  'Drishti Nashta — Aura-cleansing Bath Salts, ₹699. Rock salt and Bhimseni camphor.',
  'Kavach Tilak — Protective Roll-on Oil, ₹540. Oud and vetiver.',
].join(' ');

function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(data));
}

function allowRequest(request, response, limit) {
  const now = Date.now();
  const key = request.socket.remoteAddress ?? 'unknown';
  const entry = requestCounts.get(key);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    requestCounts.set(key, { startedAt: now, count: 1 });
    return true;
  }
  entry.count += 1;
  if (entry.count <= limit) return true;
  response.setHeader('Retry-After', '60');
  sendJson(response, 429, { error: 'Please wait a moment before trying again.' });
  return false;
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('The request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Send a valid JSON request.'), { status: 400 });
  }
}

function getClientMessages(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > 12) {
    throw Object.assign(new Error('A conversation can include up to 12 messages at a time.'), { status: 400 });
  }
  const messages = input.map((message) => {
    if (!message || !['user', 'assistant'].includes(message.role) ||
      typeof message.content !== 'string' || message.content.trim().length === 0 ||
      message.content.length > 1600) {
      throw Object.assign(new Error('Each message must be valid text under 1,600 characters.'), { status: 400 });
    }
    return { role: message.role, content: message.content.trim() };
  });
  if (messages.at(-1).role !== 'user') {
    throw Object.assign(new Error('Send a question to continue the conversation.'), { status: 400 });
  }
  return messages;
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function validateOrigin(request) {
  const origin = request.headers.origin;
  if (!origin) return true;
  const host = request.headers.host;
  try {
    const url = new URL(origin);
    return url.host === host;
  } catch {
    return false;
  }
}

async function handlePlaceSearch(request, response, url) {
  if (request.method !== 'GET') return sendJson(response, 405, { error: 'Use GET to search places.' });
  if (!allowRequest(request, response, 20)) return;
  const query = url.searchParams.get('q')?.trim() ?? '';
  if (query.length < 2 || query.length > 100) {
    return sendJson(response, 400, { error: 'Enter a place name between 2 and 100 characters.' });
  }
  const localPlaces = findLocalPlaces(query);
  if (localPlaces.length > 0) return sendJson(response, 200, { places: localPlaces, source: 'curated' });
  try {
    const endpoint = new URL('https://geocoding-api.open-meteo.com/v1/search');
    endpoint.searchParams.set('name', query);
    endpoint.searchParams.set('count', '6');
    endpoint.searchParams.set('language', 'en');
    endpoint.searchParams.set('format', 'json');
    const result = await fetch(endpoint, { signal: AbortSignal.timeout(10_000) });
    if (!result.ok) throw new Error('The place lookup service is unavailable.');
    const data = await result.json();
    const places = (data.results ?? []).map((place) => ({
      id: place.id,
      name: place.name,
      admin1: place.admin1 ?? '',
      country: place.country ?? '',
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone ?? '',
    }));
    return sendJson(response, 200, { places });
  } catch {
    return sendJson(response, 502, { error: 'Birth-place lookup is temporarily unavailable. Check your connection and try again.' });
  }
}

async function handleTimeZone(request, response, url) {
  if (request.method !== 'GET') return sendJson(response, 405, { error: 'Use GET to look up a timezone.' });
  const latitude = Number(url.searchParams.get('latitude'));
  const longitude = Number(url.searchParams.get('longitude'));
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return sendJson(response, 400, { error: 'Choose a valid birth place first.' });
  }
  try {
    const endpoint = new URL('https://api.open-meteo.com/v1/forecast');
    endpoint.searchParams.set('latitude', String(latitude));
    endpoint.searchParams.set('longitude', String(longitude));
    endpoint.searchParams.set('daily', 'weather_code');
    endpoint.searchParams.set('forecast_days', '1');
    endpoint.searchParams.set('timezone', 'auto');
    const result = await fetch(endpoint, { signal: AbortSignal.timeout(10_000) });
    if (!result.ok) throw new Error('The timezone service is unavailable.');
    const data = await result.json();
    if (typeof data.timezone !== 'string' || data.timezone.length > 100) {
      throw new Error('The timezone could not be determined.');
    }
    return sendJson(response, 200, { timeZone: data.timezone });
  } catch {
    return sendJson(response, 502, { error: 'We could not determine the birth-place timezone. Please try the lookup again.' });
  }
}

async function handleChat(request, response) {
  if (request.method !== 'POST') return sendJson(response, 405, { error: 'Use POST to send a message.' });
  if (!validateOrigin(request)) return sendJson(response, 403, { error: 'This request origin is not allowed.' });
  if (!allowRequest(request, response, 12)) return;
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return sendJson(response, 503, {
      error: 'The astrology assistant is not connected yet. Add OPENAI_API_KEY to the server environment to enable live AI replies.',
      code: 'AI_NOT_CONFIGURED',
    });
  }

  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return sendJson(response, error.status ?? 400, { error: error.message });
  }
  let messages;
  try {
    messages = getClientMessages(body.messages);
  } catch (error) {
    return sendJson(response, 400, { error: error.message });
  }
  const chart = body.chart;
  if (!chart || !VALID_SIGN_LABELS.has(chart.sun) || !VALID_SIGN_LABELS.has(chart.moon) ||
    !VALID_SIGN_LABELS.has(chart.ascendant) ||
    !VALID_NAKSHATRA_LABELS.has(chart.nakshatra)) {
    return sendJson(response, 400, { error: 'Generate a birth chart before starting a personalized conversation.' });
  }

  const apiUrl = process.env.OPENAI_BASE_URL?.trim() || DEFAULT_AI_URL;
  let parsedUrl;
  try {
    parsedUrl = new URL(apiUrl);
  } catch {
    return sendJson(response, 500, { error: 'The AI provider URL is not configured correctly.' });
  }
  const isLocalProvider = ['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname);
  if (parsedUrl.protocol !== 'https:' && !(isLocalProvider && parsedUrl.protocol === 'http:')) {
    return sendJson(response, 500, { error: 'The AI provider URL must use HTTPS.' });
  }

  const systemPrompt = [
    'You are Nakshatra Aura, a kind, thoughtful Vedic astrology guide.',
    'Respond with cultural respect and clear language. Explain chart symbolism as a traditional, reflective perspective, never as scientific fact or a guaranteed prediction.',
    'Use the supplied sidereal birth-chart placements when relevant; do not invent planetary placements, dates, transits, or life events.',
    'Ask one concise follow-up question if the customer’s question is too vague to answer helpfully.',
    'Never give medical, legal, investment, or other high-stakes professional advice. Encourage a qualified professional for those concerns.',
    'Do not pressure the customer to buy a product or claim a remedy will prevent harm, cure illness, or guarantee an outcome.',
    `When a relevant customer question calls for a ritual suggestion, you may mention products from this catalog with their exact name and price: ${REMEDY_CATALOG} Do not invent products, prices, discounts, or promised results.`,
    `Birth-chart context: sidereal Sun in ${chart.sun}; Moon in ${chart.moon}; Ascendant in ${chart.ascendant}; Janma Nakshatra ${chart.nakshatra}.`,
  ].join(' ');

  try {
    const result = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        temperature: 0.6,
        max_tokens: 500,
      }),
      signal: AbortSignal.timeout(35_000),
    });
    if (!result.ok) {
      const requestId = result.headers.get('x-request-id');
      return sendJson(response, 502, {
        error: 'The AI provider could not answer right now. Please try again in a moment.',
        ...(requestId ? { requestId } : {}),
      });
    }
    const data = await result.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || content.trim().length === 0) {
      return sendJson(response, 502, { error: 'The AI provider returned an empty response. Please try again.' });
    }
    return sendJson(response, 200, { reply: content.trim() });
  } catch (error) {
    const timedOut = error.name === 'TimeoutError';
    return sendJson(response, timedOut ? 504 : 502, {
      error: timedOut ? 'The response is taking longer than expected. Please try again.' : 'The AI provider could not be reached. Please try again in a moment.',
    });
  }
}

export async function handleApiRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/api/status' && request.method === 'GET') {
    return sendJson(response, 200, { aiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()) });
  }
  if (url.pathname === '/api/places') return handlePlaceSearch(request, response, url);
  if (url.pathname === '/api/timezone') return handleTimeZone(request, response, url);
  if (url.pathname === '/api/chat') return handleChat(request, response);
  return sendJson(response, 404, { error: 'API route not found.' });
}
