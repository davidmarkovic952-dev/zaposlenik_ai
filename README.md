# Zaposlenik.AI

**Landing page for an AI assistant that answers customers of small businesses 24/7** — bookings, prices, opening hours — on Instagram, WhatsApp and the website.

![Zaposlenik.AI](docs/home.png)

## What's in the repo

- Marketing page with an interactive conversation demo (bookings, FAQ, dashboard preview)
- **Lead capture that actually works**: the sign-up form validates the e-mail, blocks bots with a honeypot field, attaches UTM parameters and POSTs JSON to a webhook (n8n, Formspree, Make). Without a webhook it falls back to opening an e-mail.
- Custom cursor only on devices with a mouse (touch devices get the normal cursor)

v1 showed a "check your inbox" message without sending the e-mail anywhere, so every lead was lost.

## Structure

```
src/lead.ts          validation, honeypot, UTM, webhook submit — unit-tested
src/App.tsx          React landing page — sections, interactive demo, lead form
src/demoScreens.ts   static demo conversations
```

## Run

```bash
npm install
npm test
cp .env.example .env    # set VITE_LEAD_WEBHOOK
npm run dev
```

## Stack

React 19 · TypeScript · Vite · Vitest · n8n webhook · GitHub Actions / Pages

---

Built by [David Marković](https://github.com/davidmarkovic952-dev) under Provento Solutions.
