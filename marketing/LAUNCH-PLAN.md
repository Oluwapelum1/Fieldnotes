# Fieldnotes — Launch Plan

A 6-week plan to launch and sell the Fieldnotes template on a $0 budget. Every post, listing and email below is written to match the product: no fake reviews, no invented numbers, nothing we can't show.

**The one-line pitch:** *The honest landing page template for AI products: it shows the product working, sources every claim, and tells buyers what it can't do yet.*

**Who we're selling to (in order of how easily they buy):**
1. **Indie founders and solo builders** launching an AI or SaaS product. They want to look credible without hiring a designer.
2. **Framer designers and freelancers** who build launch sites for clients and want a standout starting point.
3. **Small agencies** that reuse templates across many client projects (Agency licence).

**Goal for the first 30 days after launch:** 50 sales, 500 email subscribers, and 10 written testimonials from real buyers. These are targets to measure against, not promises.

---

## Phase 1 — Get ready (Weeks 1–2)

### Must-do before anyone sees it
- [ ] **Buy a domain** (e.g. `fieldnotes.design` or `getfieldnotes.com`), connect it in Vercel, set `siteUrl` in `config/site.json`.
- [ ] **Connect a real signup form** (`formEndpoint`). Free options: Formspree, Tally, or a Buttondown/ConvertKit form. This becomes your waitlist and email list.
- [ ] **Replace placeholder emails** in `config/site.json` with a real inbox (e.g. `hello@yourdomain`).
- [ ] **Pick a store.** Recommended: **Lemon Squeezy** (acts as merchant of record, so it handles global VAT and sales tax; check it supports payouts in your country) or **Gumroad**. Set up the three licences from `SALES-LISTING.md`: $79 / $149 / $299.
- [ ] **Package the download:** a clean `.zip` of the repo (no `node_modules`, `.next`, `out`, `.env*`), plus a one-page `START-HERE.pdf` covering install, edit `config/`, deploy.
- [ ] **Write a licence file** (`LICENSE.txt`) spelling out the Personal / Commercial / Agency terms.
- [ ] **Upload the promo video** to YouTube (unlisted is fine to start) and embed it on the store page.

### Make it easy to say yes
- [ ] **Live demo link** on every listing: https://fieldnotes-green.vercel.app (or your new domain).
- [ ] **Screenshots for the store** (1600×1200): hero, demo with source chip open, "can't do yet" table, data journey, night mode, Arabic RTL, mobile.
- [ ] **A 15-second GIF** of the demo running, for Twitter/X and Product Hunt.
- [ ] **Free sample:** release one component free (e.g. the "Honest Limits" table) as a lead magnet in exchange for an email.

### Start warming people up (in parallel)
- Post **build-in-public** updates 3× a week on X/Twitter and LinkedIn (drafts in the content calendar below).
- Collect a **waitlist** with a "Launch day: 30% off for the first 50 buyers" offer.

---

## Phase 2 — Soft launch (Week 3)

Quietly put it on sale and get the first buyers and feedback before the big push.

- [ ] Email the waitlist: *"It's live. You get 30% off before anyone else."*
- [ ] Send it personally to **10–15 founder friends or builders** and ask for honest feedback (not a review in exchange for a free copy; just their opinion).
- [ ] Fix anything confusing they report.
- [ ] Ask the first happy buyers: *"Would you mind if I quoted you on the page?"* Only real words, with permission.

---

## Phase 3 — Launch week (Week 4)

| Day | Where | What to do |
| :--- | :--- | :--- |
| **Mon** | X/Twitter + LinkedIn | Post the promo video with the launch thread (copy below). Pin it. |
| **Tue** | **Product Hunt** | Launch at **12:01 am Pacific time** (9:01 am in UTC+1 from November to March, 8:01 am the rest of the year). Post the maker comment straight away. Reply to every comment that day. Share the link with your list and friends, asking them to *check it out*, not to "upvote" (Product Hunt penalises vote requests). |
| **Wed** | Reddit | One honest post in **r/SideProject** and **r/nextjs** ("Show-off Saturday" threads where required). Read each subreddit's self-promotion rules first. |
| **Thu** | Indie Hackers + Hacker News | Indie Hackers: "I built an honest landing page template; here's the thinking." Hacker News: **Show HN: Fieldnotes – a landing page template that admits what your product can't do**. Link the live demo, not the store. |
| **Fri** | Framer community + Dribbble/Behance | Post the Framer pack in the Framer community and showcase shots on Dribbble. |
| **Sat–Sun** | Everywhere | Reply to comments, thank buyers, and share a plain recap: what worked, what didn't. |

**Launch offer:** 30% off for the first 50 buyers *or* until Sunday midnight, whichever comes first. State both limits clearly; it's part of the brand.

---

## Phase 4 — Keep it selling (Weeks 5–6 and beyond)

- **Marketplaces:** submit to the **Framer Marketplace** and consider **ThemeForest** (check their exclusivity rules first: an exclusive deal pays more but you can't sell elsewhere).
- **Directories (one afternoon, free):** SaaSHub, Uneed, Microlaunch, BetaList, There's An AI For That, Toolify, Awesome Next.js lists on GitHub.
- **SEO blog posts** on your domain (Fieldnotes ships with good SEO built in):
  - "How to build trust on an AI landing page (with examples)"
  - "Why your AI startup needs a 'What it can't do' section"
  - "Landing page copy that won't get your startup in trouble: avoid these 7 claims"
- **Affiliate programme:** 30% commission via Lemon Squeezy affiliates for designers and newsletter writers.
- **YouTube / TikTok:** short "landing page teardown" videos comparing hype pages to honest ones. Use the vertical promo cut.
- **Partnerships:** offer a discount code to AI newsletters, founder communities and no-code bootcamps.
- **Updates:** ship a small update every month (a new section, a new language) and announce it. It's a reason to post and a reason to buy.

---

## Content calendar (copy-ready)

**Build-in-public post 1: the problem**
> Every AI landing page I see has the same three things:
> 🔮 a glowing orb
> 🟣 a purple gradient
> 📈 a promise like "10x your productivity" with no proof
>
> I'm building a template that does the opposite. More soon.

**Build-in-public post 2: the idea**
> What if a landing page told you what the product *can't* do?
>
> I added a "What it can't do yet" section to my template. Felt risky. Turns out it's the part people trust most.
> [screenshot of the limits table]

**Build-in-public post 3: a detail**
> Small thing I'm proud of: every claim in the demo has a little source tag. Click it and you see the exact line it came from.
> [GIF of a source chip opening]

**Build-in-public post 4: behind the scenes**
> My template won't let you write "guaranteed" or "100% accurate" unless you link evidence. The build just… fails. 😅
> Honesty, enforced by code.

**Launch thread (X/Twitter)**
> 1/ Today I'm launching **Fieldnotes**: the honest landing page template for AI products. 🧪
> [promo video]
>
> 2/ Most AI sites ask you to trust them. Fieldnotes shows the product working, sources every claim, and lists what it can't do yet.
>
> 3/ What's inside:
> • a live, inspectable demo in the hero
> • a "what it can't do" section
> • a data-journey map
> • honest pricing + value calculator
> • 5 languages (incl. Arabic RTL), light & dark
>
> 4/ Built with Next.js + Tailwind, plus a Framer version. Accessible, fast, no trackers.
>
> 5/ Launch week: 30% off for the first 50 people.
> Live demo → [link]
> Get it → [store link]

**LinkedIn post**
> AI buyers have learned to ignore big promises. So I built a landing page template that doesn't make any.
>
> Fieldnotes shows your product working, links every claim to its source, and openly lists what it can't do yet. It's designed like a lab notebook, available in five languages, and ready to deploy.
>
> If you're launching an AI or SaaS product this year, I'd love your honest take: would you put a "what it can't do" section on your own site?
> [promo video] · Live demo: [link]

**Launch-day email**
> **Subject:** It's live (and you get first dibs)
>
> Hi [name],
>
> Fieldnotes is out. It's the landing page template I've been building for AI products: it shows the product working, sources every claim, and is honest about the limits.
>
> As a thank-you for joining early, you get **30% off** until Sunday (or until the first 50 copies go).
>
> → See the live demo: [link]
> → Get Fieldnotes: [store link]
>
> If you have any questions, just hit reply. It comes straight to me.
>
> [Your name]

---

## What to measure (weekly)

| Metric | Where to find it | Week-4 target |
| :--- | :--- | :--- |
| Store visits → sales (conversion) | Lemon Squeezy / Gumroad | 2–4% |
| Sales by licence | Store dashboard | Track which licence sells most |
| Email subscribers | Your form provider | 500 by day 30 |
| Live demo visitors | Vercel Analytics (turn on in project settings) | — |
| Top traffic sources | Store + Vercel analytics | Double down on the top 2 |
| Refund requests & reasons | Store dashboard | Read every one; fix the cause |

Review every Friday: keep what brings buyers, drop what doesn't.

---

## Budget

| Item | Cost |
| :--- | :--- |
| Domain | ~$12 / year |
| Hosting (Vercel Hobby) | $0 (move to Pro, $20/month, once you're earning commercially) |
| Store (Lemon Squeezy / Gumroad) | $0 upfront; they take a percentage per sale |
| Email list (Buttondown / ConvertKit free tier) | $0 |
| ElevenLabs (voiceovers for future videos) | $0–$5 / month |
| **Total to launch** | **about $12** |

---

## Rules we don't break

- No fake reviews, testimonials or "used by 1,000 teams" numbers. Only real buyers' words, with permission.
- Launch discounts have a real limit and a real end date.
- Every feature claimed in a listing must be visible in the live demo.
- Ask people to *look*, never to upvote or review in exchange for anything.
