// Smoke tests for the homepage (current site + Concept C pieces).
// Run from the repo root:  python3 -m http.server 8765 &  then  node tests/smoke.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://localhost:8765/';
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) failed++; };

// ONLY=1,4 runs just those groups, so they can run side by side
const want = n => !process.env.ONLY || process.env.ONLY.split(',').includes(String(n));

const browser = await chromium.launch({ args: GL });
const open = [];
// each WebGL page is heavy in a software renderer; close the previous ones before the next test
async function closeAll() { while (open.length) await open.pop().close(); }
async function page(opts = {}, url = BASE, route) {
  const ctx = await browser.newContext(opts);
  if (route) await route(ctx);
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  open.push(ctx);
  return p;
}

// 1 · Desktop: hero, factory hotspots, keyboard, Escape
if (want(1)) {
  const p = await page({ viewport: { width: 1440, height: 900 } });
  ok(await p.locator('h1').count() === 1, 'exactly one h1');
  ok((await p.textContent('h1')).includes('I make factories faster'), 'hero statement is real HTML text');
  ok(await p.locator('.quick-link').isVisible(), 'Quick view visible in header');
  await p.waitForSelector('#hotspots:not([hidden])', { timeout: 60000 });
  ok(await p.locator('.hotspot:not([hidden])').count() === 6, 'six factory hotspots');
  await p.locator('.hotspot[data-hotspot="analytics"]').focus(); await p.keyboard.press('Enter');
  ok(await p.locator('#hotspot-panel').isVisible(), 'hotspot opens its panel from the keyboard');
  ok((await p.getAttribute('#hp-link', 'href')) === 'kpi-dashboard.html', 'analytics hotspot links to the KPI case study');
  await p.keyboard.press('Escape');
  ok(await p.locator('#hotspot-panel').isHidden(), 'Escape closes the panel');
  ok(await p.evaluate(() => document.activeElement.dataset.hotspot === 'analytics'), 'focus returns to the hotspot');
  await p.click('a.btn-lead');
  await p.waitForTimeout(1200);
  const top = await p.evaluate(() => document.getElementById('work').getBoundingClientRect().top);
  ok(top >= 0 && top < 160, `Explore My Work lands on featured work (${Math.round(top)}px)`);
  await p.waitForTimeout(800);
  ok(await p.locator('#hotspots').isHidden(), 'hotspots hide once the hero scrolls away');
  ok(p.errors.length === 0, `no page errors ${p.errors.join(' | ')}`);
}

await closeAll();
// 2 · Work explorer: discipline filters, count, shareable query
if (want(2)) {
  const p = await page({ viewport: { width: 1280, height: 900 } }, BASE + '?filter=auto#explorer');
  const visible = () => p.locator('.lib-item:visible').count();
  ok(await visible() === 2, '?filter=auto shows 2 projects');
  ok(await p.locator('.ex-intro[data-for="auto"]').isVisible(), 'Automation steps and description show');
  await p.click('.chip[data-filter="quality"]');
  ok(await visible() === 4, 'Quality & Projects shows 4');
  ok(new URL(p.url()).searchParams.get('filter') === 'quality', 'URL keeps the filter');
  await p.click('.chip[data-filter="all"]');
  ok(await visible() === 10, 'All shows 10');
  ok((await p.textContent('#ex-count')).startsWith('Showing 10'), 'result count announced');
}

await closeAll();
// 3 · About fold-outs
if (want(3)) {
  const p = await page({ viewport: { width: 1280, height: 900 } }, BASE + '#about');
  const fold = p.locator('.fold').first();
  await fold.locator('summary').click();
  ok(await fold.evaluate(d => d.open), 'Career fold-out opens');
}

await closeAll();
// 4 · No horizontal overflow; phones get no hotspot overlay
if (want(4)) for (const w of [320, 375, 430, 768, 1024, 1920]) {
  const phone = w < 900;
  const p = await page({ viewport: { width: w, height: 800 }, isMobile: phone, hasTouch: phone });
  ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `${w}px: no horizontal overflow`);
  if (phone) ok(await p.locator('.hotspot:visible').count() === 0, `${w}px: no hotspot overlay`);
}

await closeAll();
// 5 · Reduced motion still works
if (want(5)) {
  const p = await page({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await p.waitForTimeout(1500);
  ok(p.errors.length === 0, 'reduced motion: no page errors');
}

await closeAll();
// 6 · Failed factory model: no errors, content intact
if (want(6)) {
  const p = await page({ viewport: { width: 1440, height: 900 } }, BASE, ctx => ctx.route('**/connected-factory.glb', r => r.abort()));
  await p.waitForTimeout(3000);
  ok(p.errors.length === 0, 'failed model load throws no page errors');
  ok(await p.locator('h1').isVisible() && await p.locator('a.btn-lead').isVisible(), 'hero text and buttons still there');
}

await closeAll();
// 7 · Internal links and anchors resolve
if (want(7)) {
  const p = await page({ viewport: { width: 1280, height: 900 } });
  const hrefs = await p.$$eval('a[href]', as => [...new Set(as.map(a => a.getAttribute('href')))]);
  for (const h of hrefs) {
    if (/^(https?:|mailto:)/.test(h) || h === '#') continue;
    const [path, hash] = h.split('#');
    if (path) { const r = await p.request.get(new URL(path, BASE).href); ok(r.ok(), `link ${h} → ${r.status()}`); }
    else if (hash) ok(await p.locator('#' + hash).count() === 1, `anchor #${hash} exists`);
  }
}

await closeAll();
await browser.close();
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
