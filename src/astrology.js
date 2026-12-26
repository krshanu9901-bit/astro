import { AstroTime, Body, Ecliptic, EclipticGeoMoon, GeoVector, SiderealTime } from 'astronomy-engine';

export const ZODIAC_SIGNS = [
  { name: 'Aries', sanskrit: 'Mesha', element: 'Fire', quality: 'Cardinal' },
  { name: 'Taurus', sanskrit: 'Vrishabha', element: 'Earth', quality: 'Fixed' },
  { name: 'Gemini', sanskrit: 'Mithuna', element: 'Air', quality: 'Mutable' },
  { name: 'Cancer', sanskrit: 'Karka', element: 'Water', quality: 'Cardinal' },
  { name: 'Leo', sanskrit: 'Simha', element: 'Fire', quality: 'Fixed' },
  { name: 'Virgo', sanskrit: 'Kanya', element: 'Earth', quality: 'Mutable' },
  { name: 'Libra', sanskrit: 'Tula', element: 'Air', quality: 'Cardinal' },
  { name: 'Scorpio', sanskrit: 'Vrishchika', element: 'Water', quality: 'Fixed' },
  { name: 'Sagittarius', sanskrit: 'Dhanu', element: 'Fire', quality: 'Mutable' },
  { name: 'Capricorn', sanskrit: 'Makara', element: 'Earth', quality: 'Cardinal' },
  { name: 'Aquarius', sanskrit: 'Kumbha', element: 'Air', quality: 'Fixed' },
  { name: 'Pisces', sanskrit: 'Meena', element: 'Water', quality: 'Mutable' },
];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
  'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

const DEGREE_IN_SIGN = 30;
const NAKSHATRA_SPAN = 360 / NAKSHATRAS.length;
const PLANETS = [
  { name: 'Sun', sanskrit: 'Surya', body: Body.Sun },
  { name: 'Moon', sanskrit: 'Chandra', body: Body.Moon },
  { name: 'Mars', sanskrit: 'Mangala', body: Body.Mars },
  { name: 'Mercury', sanskrit: 'Budha', body: Body.Mercury },
  { name: 'Jupiter', sanskrit: 'Guru', body: Body.Jupiter },
  { name: 'Venus', sanskrit: 'Shukra', body: Body.Venus },
  { name: 'Saturn', sanskrit: 'Shani', body: Body.Saturn },
];

const radians = (value) => value * Math.PI / 180;
const normalize = (angle) => ((angle % 360) + 360) % 360;

function getLocalDateParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
}

export function localBirthTimeToUtc(birthDate, birthTime, timeZone) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(birthTime);
  if (!dateMatch || !timeMatch) throw new Error('Enter a valid birth date and time.');
  const [, yearText, monthText, dayText] = dateMatch;
  const [, hourText, minuteText] = timeMatch;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const expected = Date.UTC(year, month - 1, day, hour, minute);
  const checkDate = new Date(expected);
  if (checkDate.getUTCFullYear() !== year || checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day || hour > 23 || minute > 59) {
    throw new Error('Enter a valid birth date and time.');
  }
  if (expected > Date.now()) throw new Error('The birth date cannot be in the future.');

  let utcMilliseconds = expected;
  try {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const local = getLocalDateParts(new Date(utcMilliseconds), timeZone);
      const observedAsUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
      const corrected = utcMilliseconds + expected - observedAsUtc;
      if (corrected === utcMilliseconds) break;
      utcMilliseconds = corrected;
    }
  } catch {
    throw new Error('The birth place timezone could not be determined. Choose a suggested birth place and try again.');
  }
  const utcDate = new Date(utcMilliseconds);
  const localAfterConversion = getLocalDateParts(utcDate, timeZone);
  if (localAfterConversion.year !== year || localAfterConversion.month !== month ||
    localAfterConversion.day !== day || localAfterConversion.hour !== hour ||
    localAfterConversion.minute !== minute) {
    throw new Error('That local birth time is ambiguous or did not occur because of a daylight-saving change. Check the time with your family.');
  }
  return utcDate;
}

function getLahiriAyanamsha(date) {
  const year = date.getUTCFullYear() + (date.getUTCMonth() + 0.5) / 12;
  return 23.853055 + (year - 2000) * 0.013968;
}

function getSign(longitude) {
  const signIndex = Math.floor(normalize(longitude) / DEGREE_IN_SIGN);
  const sign = ZODIAC_SIGNS[signIndex];
  return {
    ...sign,
    index: signIndex,
    degrees: normalize(longitude) - signIndex * DEGREE_IN_SIGN,
  };
}

function getNakshatra(longitude) {
  const normalized = normalize(longitude);
  const index = Math.floor(normalized / NAKSHATRA_SPAN);
  const within = normalized - index * NAKSHATRA_SPAN;
  return {
    name: NAKSHATRAS[index],
    pada: Math.min(4, Math.floor(within / (NAKSHATRA_SPAN / 4)) + 1),
  };
}

function getSiderealAltitude(longitude, latitude, siderealTimeDegrees) {
  const obliquity = radians(23.439291);
  const eclipticLongitude = radians(longitude);
  const rightAscension = Math.atan2(Math.sin(eclipticLongitude) * Math.cos(obliquity), Math.cos(eclipticLongitude));
  const declination = Math.asin(Math.sin(eclipticLongitude) * Math.sin(obliquity));
  const hourAngle = radians(siderealTimeDegrees) - rightAscension;
  const geographicLatitude = radians(latitude);
  return Math.asin(
    Math.sin(geographicLatitude) * Math.sin(declination) +
    Math.cos(geographicLatitude) * Math.cos(declination) * Math.cos(hourAngle),
  );
}

function getAscendant(utcDate, latitude, longitude) {
  const localSiderealDegrees = normalize(SiderealTime(utcDate) * 15 + longitude);
  let previousLongitude = 0;
  let previousAltitude = getSiderealAltitude(previousLongitude, latitude, localSiderealDegrees);
  let lower = null;
  let upper = null;
  for (let currentLongitude = 1; currentLongitude <= 360; currentLongitude += 1) {
    const currentAltitude = getSiderealAltitude(currentLongitude, latitude, localSiderealDegrees);
    if (previousAltitude <= 0 && currentAltitude > 0) {
      lower = currentLongitude - 1;
      upper = currentLongitude;
      break;
    }
    previousLongitude = currentLongitude;
    previousAltitude = currentAltitude;
  }
  if (lower === null || upper === null) throw new Error('We could not calculate the rising sign for this birth location.');
  for (let iteration = 0; iteration < 40; iteration += 1) {
    const midpoint = (lower + upper) / 2;
    if (getSiderealAltitude(midpoint, latitude, localSiderealDegrees) > 0) upper = midpoint;
    else lower = midpoint;
  }
  return normalize((lower + upper) / 2 - getLahiriAyanamsha(utcDate));
}

function getMeanLunarNode(date) {
  const julianCenturies = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  return normalize(
    125.04452 - 1934.136261 * julianCenturies +
    0.0020708 * julianCenturies ** 2 + julianCenturies ** 3 / 450000,
  );
}

export function calculateVedicChart({ birthDate, birthTime, timeZone, latitude, longitude }) {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('Choose a valid birth place before calculating your chart.');
  }
  const utcDate = localBirthTimeToUtc(birthDate, birthTime, timeZone);
  const astronomyTime = new AstroTime(utcDate);
  const followingDay = new AstroTime(new Date(utcDate.getTime() + 86400000));
  const ayanamsha = getLahiriAyanamsha(utcDate);
  const planets = PLANETS.map(({ name, sanskrit, body }) => {
    const longitudeAt = (time) => body === Body.Moon
      ? EclipticGeoMoon(time).lon
      : normalize(Ecliptic(GeoVector(body, time, true)).elon);
    const tropicalLongitude = longitudeAt(astronomyTime);
    const nextDayLongitude = longitudeAt(followingDay);
    const dailyMotion = ((nextDayLongitude - tropicalLongitude + 540) % 360) - 180;
    const siderealLongitude = normalize(tropicalLongitude - ayanamsha);
    return {
      name,
      sanskrit,
      longitude: siderealLongitude,
      sign: getSign(siderealLongitude),
      nakshatra: getNakshatra(siderealLongitude),
      retrograde: !['Sun', 'Moon'].includes(name) && dailyMotion < 0,
    };
  });
  const rahuLongitude = normalize(getMeanLunarNode(utcDate) - ayanamsha);
  const ascendantLongitude = getAscendant(utcDate, latitude, longitude);
  const sun = planets.find((planet) => planet.name === 'Sun');
  const moon = planets.find((planet) => planet.name === 'Moon');
  const nodes = [
    { name: 'Rahu', sanskrit: 'Rahu', longitude: rahuLongitude },
    { name: 'Ketu', sanskrit: 'Ketu', longitude: normalize(rahuLongitude + 180) },
  ].map((node) => ({ ...node, sign: getSign(node.longitude), nakshatra: getNakshatra(node.longitude), retrograde: true }));
  const rising = { name: 'Ascendant', sanskrit: 'Lagna', longitude: ascendantLongitude, sign: getSign(ascendantLongitude) };
  return {
    system: 'Vedic sidereal · Lahiri ayanamsha · whole-sign houses',
    ayanamsha: Number(ayanamsha.toFixed(3)),
    utcDate: utcDate.toISOString(),
    sun,
    moon,
    ascendant: rising,
    nakshatra: moon.nakshatra,
    planets: [...planets, ...nodes],
    houses: Array.from({ length: 12 }, (_, index) => {
      const signIndex = (rising.sign.index + index) % ZODIAC_SIGNS.length;
      const sign = { ...ZODIAC_SIGNS[signIndex], index: signIndex };
      return {
        number: index + 1,
        sign,
        planets: [...planets, ...nodes]
          .filter((planet) => (planet.sign.index - rising.sign.index + 12) % 12 === index)
          .map((planet) => planet.name),
      };
    }),
  };
}

export function formatDegrees(value) {
  const wholeDegrees = Math.floor(value);
  const minutes = Math.round((value - wholeDegrees) * 60);
  return `${String(wholeDegrees).padStart(2, '0')}° ${String(minutes % 60).padStart(2, '0')}′`;
}
