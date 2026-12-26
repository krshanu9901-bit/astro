# Nakshatra Aura

A responsive React storefront and Vedic astrology consultation platform, styled around the supplied charcoal-and-gold references. It includes an astronomy-engine-powered sidereal birth-chart report, searchable birth places, a private AI consultation API, consultation request flow, subscription durations, referral rewards, product cards, and a working in-memory shopping bag.

## Run locally

```sh
npm install
npm run dev
```

Create `.env` from `.env.example` and add a server-side AI key to enable chat replies. `OPENAI_API_KEY` is only read by the Node server; never add a `VITE_` prefix or put a provider secret in React code. Configure `OPENAI_BASE_URL` and `OPENAI_MODEL` on the server if you use another OpenAI-compatible provider.

`npm run build` creates the production site in `dist/`. `npm start` serves the production website and API using the Node server. Node.js 22 or newer is required.

## Birth charts and chat

- The chart calculates geocentric Sun/planet positions, a geocentric Moon position, Lahiri sidereal signs, Moon nakshatra and pada, an ascendant from the entered place and local birth time, and whole-sign houses. Place search and timezone lookup use Open-Meteo's public geocoding/timezone APIs.
- AI replies use the server-only OpenAI-compatible chat-completions endpoint. If no key is configured, the interface explains that setup is needed and does not invent an AI answer.
- This project has no account/authentication or database. Until those modules are integrated, the one-free-question limit is a per-browser daily convenience, not account-enforced or tamper-proof; paid subscription checks and production limits require server-side accounts and storage. Remembering a chart is opt-in and stores birth data and messages in that device's local storage; use “Remove saved chart and chat” to clear it.
- Chart calculations are for cultural and reflective interest, not guaranteed predictions. AI responses are not professional medical, legal, or financial advice.

Booking, payment processing, verified accounts, durable multi-device history, and account-level subscription enforcement still require the corresponding production integrations.
