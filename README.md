# Amigo Invisible 🎁

A simple family gift-exchange (Secret Santa) web app, designed for people who are not used to technology:

- **No login.** The organizer creates the draw and gets one secret link per person to send by WhatsApp.
- **Big text, one step at a time.** Each person opens their link and taps one button to see who they give a gift to.
- **Price limit in US dollars**, shown to everyone.
- **Gift categories, not products:** wishes are picked from categories (kitchen, books, plants, technology…), never specific products or store links.
- **Wishlist:** each person taps the gift categories they like (and can add a short note); the person who gives to them sees it.
- **Exclusions:** mark couples (or anyone) who must not get each other.
- **The organizer page does not show who got whom**, only who has already opened their link. It does hold everyone's personal links, so keep the organizer link private.

Stack: Next.js (App Router) + [Upstash Redis](https://upstash.com/) via the Vercel Marketplace.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests (Vitest)
npm run build   # production build
```

Without Redis credentials, local development uses an in-memory store (data is lost when the server restarts). In production (`npm run build && npm start`, or Vercel), Redis credentials are required: without them the pages show an error instead of losing data.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In [vercel.com](https://vercel.com) → **Add New… → Project**, import the repository (framework: Next.js, defaults are fine).
3. In the project → **Storage** (or **Marketplace**) → add **Upstash for Redis** (free plan) and connect it to the project. This injects `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`), which the app reads automatically.
4. **Redeploy** so the new environment variables are picked up.
5. Open the site, create the exchange, and send each person their link by WhatsApp.

## How to use it (for the organizer)

1. Open the site and fill in: exchange name, maximum price (USD), date (optional), and everyone's names (include yourself).
2. Optionally mark couples who must not get each other.
3. Tap **Hacer el sorteo**.
4. **Save the organizer link** (it is the only way back to that page).
5. Tap **Enviar por WhatsApp** next to each name. Do not open other people's links, or you will spoil the surprise.
6. The organizer page shows ✅ when each person has seen who they give to.
