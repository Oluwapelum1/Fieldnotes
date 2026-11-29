// video/capture.mjs — Records every scene of the promo from the live site at 1920×1080.
// Uses Chrome's screencast (high-quality JPEG frames with timestamps) rather than Playwright's
// built-in recorder, which is heavily compressed. Output: frames/<scene>/frame-*.jpg + index.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { BASE, scenes } from './script.mjs';
import { overlayInit } from './overlay.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = path.join(here, 'frames');
const W = 1920;
const H = 1080;
const only = process.argv.slice(2); // optional: node capture.mjs 06-pile 09-themes

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


// Site scenes render at 1440×810 CSS px with a 1.333 pixel ratio: UI reads ~33% larger, still sharp at 1080p.
// Designed title cards (intro/end) are laid out at 1920×1080 CSS px.
async function newPage(browser, card = false) {
  const context = await browser.newContext({
    viewport: card ? { width: W, height: H } : { width: 1440, height: 810 },
    deviceScaleFactor: card ? 1 : W / 1440,
    reducedMotion: 'no-preference',
  });
  await context.addInitScript(() => {
    try {
      localStorage.setItem('fieldnotes:motion', 'full');
      if (!sessionStorage.getItem('fn-keep-theme')) localStorage.setItem('fieldnotes:theme', 'paper');
    } catch {}
  });
  await context.addInitScript(overlayInit);
  const page = await context.newPage();
  return { context, page };
}

/** Start recording; returns stop() which resolves to the frame list. */
async function record(page, dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  let n = 0;
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const file = `frame-${String(n++).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(data, 'base64'));
    frames.push({ file, t: metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const startedAt = Date.now() / 1000;
  let mark = null;
  return {
    markStart: () => { mark = Date.now() / 1000; },
    stop: async () => {
      const end = Date.now() / 1000;
      await cdp.send('Page.stopScreencast');
      await sleep(150);
      fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ frames, startedAt, mark: mark ?? startedAt, end }, null, 1));
      return frames.length;
    },
  };
}

/** Eased programmatic scroll so camera moves look deliberate on video. */
async function glideTo(page, target, ms = 1200) {
  await page.evaluate(async ([target, ms]) => {
    const el = typeof target === 'string' ? document.querySelector(target) : null;
    const to = el ? el.getBoundingClientRect().top + scrollY - 72 : target;
    const from = scrollY;
    const t0 = performance.now();
    await new Promise((res) => {
      const step = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        scrollTo(0, from + (to - from) * e);
        p < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
  }, [target, ms]);
}

async function jumpTo(page, selector, offset = 72) {
  await page.evaluate(([s, o]) => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY - o); }, [selector, offset]);
}

async function moveAndClick(page, locator, { click = true, steps = 28 } = {}) {
  const box = await locator.first().boundingBox({ timeout: 4000 }).catch(() => null);
  if (!box) return false;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps });
  await sleep(120);
  if (click) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  return true;
}

const caption = (page, text) => page.evaluate((t) => window.__fnCaption?.(t), text);
const scene = (id) => scenes.find((s) => s.id === id);

/** Each entry sets up a page, then records the on-camera action. */
const SHOTS = {
  '01-intro': async (page, rec) => {
    await page.goto(pathToFileURL(path.join(here, 'scenes/intro.html')).href);
    await page.evaluate(() => document.fonts.ready);
    const r = await rec();
    await sleep(300);
    r.markStart();
    await page.evaluate(() => window.start());
    await sleep(8200);
    return r;
  },
  '02-opposite': async (page, rec) => {
    await page.goto(pathToFileURL(path.join(here, 'scenes/intro.html')).href + '#part2');
    await page.evaluate(() => { document.body.classList.add('part2'); return document.fonts.ready; });
    // Start from the final parody frame so the wipe reads as a continuation.
    await page.evaluate(() => { document.body.classList.remove('part2'); document.body.classList.add('go'); });
    await sleep(5200);
    const r = await rec();
    r.markStart();
    await page.evaluate(() => { document.body.classList.remove('go'); void document.body.offsetWidth; document.body.classList.add('part2', 'go'); });
    await sleep(3400);
    return r;
  },
  '03-hero': async (page, rec) => {
    const r = await rec();
    await page.goto(`${BASE}/en/`, { waitUntil: 'domcontentloaded' });
    r.markStart();
    await page.mouse.move(1120, 520);
    await sleep(1600);
    await caption(page, scene('03-hero').caption);
    await page.mouse.move(300, 540, { steps: 40 });
    await sleep(4200);
    return r;
  },
  '04-demo': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#hero-headline', 260);
    await sleep(500);
    const r = await rec();
    r.markStart();
    await glideTo(page, '[data-testid="demo-workspace"]', 1100);
    await caption(page, scene('04-demo').caption);
    await sleep(3600);
    const chip = page.locator('[data-testid="demo-workspace"] button[aria-expanded]').filter({ hasText: /m\d/i });
    await moveAndClick(page, chip);
    await sleep(3200);
    return r;
  },
  '05-steps': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '[data-testid="demo-workspace"]', 72);
    await page.getByRole('button', { name: 'Skip to end' }).click().catch(() => {});
    await sleep(800);
    const r = await rec();
    r.markStart();
    await caption(page, scene('05-steps').caption);
    await moveAndClick(page, page.locator('#hero-show-your-work-toggle'));
    await sleep(1300);
    const step = page.locator('[data-testid="demo-workspace"] li').filter({ hasText: /grouped|extracted|checked/i });
    await moveAndClick(page, step, { click: false, steps: 24 });
    await sleep(2600);
    return r;
  },
  '06-pile': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#before-after', 0);
    await sleep(900);
    await page.getByRole('button', { name: /show the mess/i }).click().catch(() => {});
    await sleep(700);
    const r = await rec();
    r.markStart();
    await caption(page, scene('06-pile').caption);
    await moveAndClick(page, page.getByRole('button', { name: /replay the sort/i }));
    await sleep(3600);
    return r;
  },
  '07-limits': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#limits', 820);
    await sleep(500);
    const r = await rec();
    r.markStart();
    await glideTo(page, '#limits', 1300);
    await caption(page, scene('07-limits').caption);
    await sleep(900);
    await moveAndClick(page, page.locator('#limits tbody tr').nth(2), { click: false });
    await sleep(800);
    await moveAndClick(page, page.locator('#limits tbody tr').nth(2));
    await sleep(3200);
    return r;
  },
  '08-data': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#data', 700);
    await sleep(500);
    const r = await rec();
    r.markStart();
    await glideTo(page, '#data', 1200);
    await caption(page, scene('08-data').caption);
    await sleep(600);
    await moveAndClick(page, page.locator('#data button[aria-pressed]').nth(2));
    await sleep(1400);
    await moveAndClick(page, page.locator('#data button[aria-pressed]').nth(3));
    await sleep(2200);
    return r;
  },
  '09-themes': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await sleep(1800);
    const r = await rec();
    r.markStart();
    await caption(page, scene('09-themes').caption);
    await moveAndClick(page, page.getByRole('button', { name: /night notebook/i }));
    await page.evaluate(() => sessionStorage.setItem('fn-keep-theme', '1'));
    await sleep(1700);
    await page.goto(`${BASE}/ar/`, { waitUntil: 'networkidle' });
    await caption(page, 'العربية · RTL');
    await sleep(1900);
    await page.goto(`${BASE}/ja/`, { waitUntil: 'networkidle' });
    await caption(page, '日本語');
    await sleep(1900);
    return r;
  },
  '10-pricing': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#calculator', 72);
    await sleep(900);
    const r = await rec();
    r.markStart();
    await caption(page, scene('10-pricing').caption);
    const slider = page.locator('#calculator input[type="range"]').first();
    await moveAndClick(page, slider);
    for (let i = 0; i < 9; i++) { await page.keyboard.press('ArrowRight'); await sleep(110); }
    await sleep(700);
    await glideTo(page, '#pricing', 900);
    await moveAndClick(page, page.getByRole('button', { name: /yearly/i }).first());
    await sleep(1400);
    await glideTo(page, '#changelog', 900);
    await sleep(1800);
    return r;
  },
  '11-ship': async (page, rec) => {
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    await jumpTo(page, '#start-free-cta', 760);
    await sleep(400);
    const r = await rec();
    r.markStart();
    await glideTo(page, '#start-free-cta', 1000);
    await page.evaluate(() => window.scrollBy(0, -60));
    await caption(page, scene('11-ship').caption);
    await moveAndClick(page, page.locator('#cta-email-input'));
    await page.keyboard.type('you@yourstartup.com', { delay: 45 });
    await moveAndClick(page, page.locator('#start-free-cta button[type="submit"]'));
    await sleep(2600);
    return r;
  },
  '12-end': async (page, rec) => {
    await page.goto(pathToFileURL(path.join(here, 'scenes/end.html')).href);
    await page.evaluate(() => document.fonts.ready);
    const r = await rec();
    await sleep(200);
    r.markStart();
    await page.evaluate(() => window.start());
    await sleep(5200);
    return r;
  },
};

const browser = await chromium.launch({ args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
for (const s of scenes) {
  if (only.length && !only.includes(s.id)) continue;
  const shot = SHOTS[s.id];
  if (!shot) throw new Error(`No shot defined for ${s.id}`);
  const { context, page } = await newPage(browser, ['01-intro', '02-opposite', '12-end'].includes(s.id));
  const dir = path.join(FRAMES, s.id);
  process.stdout.write(`● ${s.id} … `);
  try {
    const r = await shot(page, () => record(page, dir));
    const count = await r.stop();
    console.log(`${count} frames`);
  } catch (err) {
    console.log(`failed: ${err.message}`);
  }
  await context.close();
}
await browser.close();
