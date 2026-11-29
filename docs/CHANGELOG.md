# Template Changelog

## v1.1.0 — 2026-11-29

**Production readiness**
- Fixed the production build: it failed whenever Google Fonts was unreachable. Fonts are now self-hosted variable fonts (Literata, Albert Sans, Spline Sans Mono, Noto Naskh Arabic).
- Headlines now actually render in Literata (Tailwind `font-serif` was falling back to Georgia).
- Added per-locale metadata, canonical + hreflang, Open Graph/Twitter images, JSON-LD, `sitemap.xml`, `robots.txt`, web manifest, favicon set.
- `security.txt` is generated from `config/site.json` on every build; new launch check lists placeholder settings.
- Security headers for Netlify/Cloudflare (`public/_headers`) and Vercel (`vercel.json`).
- Theme/motion/currency persist across visits and apply before first paint (no theme flash); OS dark mode is respected on first visit.
- Fixed a stacked duplicate graph-paper grid, an RTL page-width bug (hidden honeypot field), the mobile menu sheet being trapped inside the blurred header, and the hero demo never autoplaying on tall layouts.
- Restored `.gitignore` entries for build output.

**Honesty fixes**
- Removed fake success states: signup demo mode now says nothing was sent; "Report a limitation" opens a real email draft; deletion/export link to the real request URLs; pricing buttons go to the real signup form; the constellation's simulated "scope verified" button is gone; "Copy summary" reports clipboard failures.

**Internationalization**
- All interface strings are localized in 5 languages (`messages/*.json` → `ui`), including the structure-only honesty notice and the custom-input sample text. Number formatting follows the page locale. Language switching keeps the current page and anchor.

**Design & motion**
- New signature motion: inked headlines, scroll reveals, stamped release badges, scroll-inked changelog spine, travelling data packet, signed footer wordmark, paper-grain texture.
- Header rebuilt: scroll-spy underline, Settings popover (language · theme · motion), animated theme icon, accessible mobile sheet (focus trap, Escape, scroll lock).
- Integration constellation rebuilt as a collision-free star chart grouped by category; mobile gets readable cards instead of a clipped table.
- "Pile to plan" slips now start as a real pile and fit the pinned stage; data-journey track aligns with the stage cards.
- `integrations.json` now accepts 1–8 categories and 1–40 items.

## v1.0.0 — 2026-11-10
- Initial release of **Fieldnotes** (Deliverable A Next.js App Router + Static Export & Deliverable B Framer Pack).
- Implemented pure deterministic `buildTimeline` demo scheduler, `runStructureOnlyPass` custom input handler, and `mulberry32` seeded SVG hand-drawn annotation engine.
- Added full 5-locale support (`en`, `es`, `de`, `ar` RTL, `ja`), Paper and Night notebooks with verified WCAG 2.2 AA contrast, and build-time Zod config validation + copy-lint.

