# Fieldnotes — Lab Notebook Landing-Page Template

**Fieldnotes** is an honest, inspectable landing page for AI products and SaaS startups. Instead of dark gradients, glowing orbs and unverifiable hype, it is designed like a researcher's engineering notebook: **Shown, Sourced, Honest**.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Vitest unit, behaviour, axe accessibility and production-readiness suites
npm run typecheck    # tsc --noEmit
npm run build        # config checks + static export into ./out
npm start            # serve ./out locally
```

Requires Node 18.18 or newer. Builds work fully offline: all fonts are self-hosted from npm (`@fontsource-variable/*`), so nothing is fetched from Google at build time or at runtime.

## Going live — checklist

`npm run build` prints every item below that still needs a real value. Set `"failOnSampleInProduction": true` in `config/site.json` to turn those warnings into build errors.

1. **`config/site.json`**
   - `siteUrl`: your production origin, no trailing slash (used for canonical URLs, hreflang, sitemap, Open Graph and `security.txt`).
   - `formEndpoint`: the URL that receives the signup `POST` (JSON body: `email`, `plan`, `billingPeriod`, `marketingConsent`, `locale`). Leave it empty and the form runs in **demo mode**: it validates input but says plainly that nothing was sent.
   - `contactEmail`, `securityContactEmail`, `reportLimitationUrl`, `requestDeletionUrl`, `exportDataUrl`.
   - `lastUpdated`: also sets the `security.txt` expiry (one year later).
2. **Replace sample content** in `config/` and set `"sample": false` on each item (`npm run check:samples` lists them).
3. **Fill in the data journey** (`config/data-journey.json`) and have counsel review privacy and security statements.
4. **Replace `public/og.png`** (1200×630 share image) and the icons in `public/` if you rebrand.
5. **Deploy `./out`** to any static host. Security headers are pre-configured:
   - Netlify / Cloudflare Pages: `public/_headers` (copied into `out/`).
   - Vercel: `vercel.json`.

## What ships

- **12-section landing page** in 5 locales (`en`, `es`, `de`, `ar` RTL, `ja`), 2 themes (Paper, Night notebook) and 3 motion levels (Full, Calm, Off; Off is the default under `prefers-reduced-motion`).
- **Preferences remembered** across visits (theme, motion, currency) and applied before first paint, so there is no theme flash.
- **SEO**: per-locale titles and descriptions, canonical URLs, `hreflang` alternates, Open Graph/Twitter cards, JSON-LD (Organization + WebSite), `sitemap.xml`, `robots.txt`, web manifest and favicons.
- **Motion system** (`components/motion/`): inked section headlines (words rise, then a seeded hand-drawn underline is drawn), scroll reveals, rubber-stamp release badges, a scroll-inked changelog spine, a travelling data packet, and a signed footer wordmark. Everything is CSS-driven, uses only `transform`/`opacity`/`stroke-dashoffset`, and stays fully visible without JavaScript.
- **Honesty gates** (`docs/HONESTY-RULES.md`): visible scripted-demo tag, copy-lint, data-journey placeholders, sample-flag audit, and a launch check.
- **Framer pack** in `framer/` (see `framer/FRAMER-PACK.md`).

## Retargeting via config alone

Every piece of copy, scenario, limitation, data-journey stage, integration, plan price, currency rate, changelog item and FAQ answer lives in `config/` and `messages/`. Interface strings for every locale live under the `ui` key of `messages/*.json`; a test fails if any locale is missing a key or a `{placeholder}`. See `docs/CONFIG.md` and `docs/HONESTY-RULES.md`.
