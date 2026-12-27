// Browser checks for the live, affiliate-only site. Run after a plain `npm run build` (no VITE_SELL_OWN).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const env = { ...process.env, VITE_SELL_OWN: '', PORT: '8795', NODE_ENV: 'development' };
const srv = spawn('node', ['scripts/dev-server.mjs'], { env, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1500));
const B = 'http://localhost:8795', results = [];
const ok = (n, c) => { results.push(!!c); console.log(c ? 'PASS' : 'FAIL', n); };
const PIC = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#c9c9d6"/></svg>';
let br;
try {
  br = await chromium.launch();
  const errors = [];
  const mk = async (viewport, colorScheme) => {
    const ctx = await br.newContext({ viewport, colorScheme });
    await ctx.addInitScript(() => { try { localStorage.setItem('sw_notice_v1', '{"noticed":true}'); } catch {} });
    await ctx.route(/images\.unsplash\.com/, r => r.fulfill({ contentType: 'image/svg+xml', body: PIC }));
    await ctx.route(/amazon\.in|myntra\.com/, r => r.fulfill({ contentType: 'text/html', body: 'store' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); return [ctx, p];
  };
  const [ctx, p] = await mk({ width: 1280, height: 900 }, 'light');
  for (const path of ['/', '/shop', '/product/sw-001', '/product/sw-003', '/about', '/faq', '/contact', '/looks/campus-streetwear', '/build', '/blog/build-a-capsule-wardrobe-under-5000', '/privacy']) {
    await p.goto(B + path); await p.waitForSelector('h1'); await p.waitForTimeout(400);
    const t = await p.locator('body').innerText();
    ok(`${path}: no shop promises, samples or placeholders`, !/\[SAMPLE\]|YOUR LEGAL|YOUR-DOMAIN|YOUR REGISTERED|free shipping|gift card|\d-day returns|ships from us|track order/i.test(path === '/privacy' ? t.replace(/gift card/gi, '') : t));
  }
  await p.goto(B + '/shop'); await p.waitForSelector('article');
  const cards = await p.locator('article').evaluateAll(els => els.map(e => ({ t: e.innerText, rel: e.querySelector('a[target=_blank]')?.rel, first: e.querySelector('a[target=_blank]')?.className })));
  ok('every card has a primary buy link marked sponsored', cards.length > 10 && cards.every(c => /sponsored/.test(c.rel || '') && !/noreferrer/.test(c.rel) && c.first === 'btn-primary'));
  ok('Amazon cards show no rupee price', cards.filter(c => /Buy on Amazon/.test(c.t)).every(c => !/₹/.test(c.t) && /See price on Amazon/.test(c.t)));
  ok('Myntra cards show a price', cards.filter(c => /Buy on Myntra/.test(c.t)).every(c => /₹/.test(c.t)));
  await p.goto(B + '/product/sw-001'); await p.waitForSelector('h1');
  let ref = null; ctx.on('request', r => { if (/amazon\.in/.test(r.url()) && r.isNavigationRequest()) ref = r.headers().referer || ''; });
  const [pop] = await Promise.all([ctx.waitForEvent('page'), p.getByRole('link', { name: 'Buy on Amazon' }).first().click()]);
  await pop.waitForLoadState();
  ok('buy opens Amazon in a new tab', /amazon\.in/.test(pop.url())); ok('Amazon can see which site sent the shopper', ref?.startsWith(B)); ok('no placeholder tag leaks', !/tag=/.test(pop.url()));
  ok('stock photo is labelled', await p.getByText('Photo shows the style.').isVisible());
  await p.goto(B + '/blog/build-a-capsule-wardrobe-under-5000'); ok('guide has buyable picks', await p.locator('section[aria-label="Shop this guide"] article').count() === 4);
  const [, m] = await mk({ width: 390, height: 800 }, 'dark');
  await m.goto(B + '/product/sw-001'); await m.waitForSelector('h1'); await m.waitForTimeout(800);
  const bar = await m.locator('.buybar').boundingBox(); ok('phone has a sticky buy bar on screen', bar && bar.y > 400 && bar.y + bar.height <= 800);
  for (const [pg, name] of [[p, 'desktop light'], [m, 'phone dark']]) {
    const bad = [];
    for (const path of ['/', '/shop', '/product/sw-001', '/looks/campus-streetwear', '/about', '/faq', '/build', '/privacy', '/contact', '/blog/build-a-capsule-wardrobe-under-5000']) {
      await pg.goto(B + path); await pg.waitForSelector('h1'); await pg.waitForTimeout(1200);
      const r = await new AxeBuilder({ page: pg }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      r.violations.forEach(v => bad.push(`${path} ${v.id}: ${v.nodes[0].html.slice(0, 120)}`));
      if (await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) bad.push(`${path} scrolls sideways`);
    }
    bad.forEach(b => console.log('   ', b)); ok(`accessibility and layout: ${name}`, !bad.length);
  }
  if (process.env.SHOTS) for (const [pg, n] of [[p, 'd'], [m, 'm']]) for (const [path, k] of [['/', 'home'], ['/shop', 'shop'], ['/product/sw-001', 'product'], ['/looks/campus-streetwear', 'look'], ['/upload', 'up']]) { await pg.goto(B + path); await pg.waitForTimeout(1500); await pg.screenshot({ path: `${process.env.SHOTS}/${n}-${k}.png` }); }
  ok('no page errors', !errors.length); errors.forEach(e => console.log(e));
} catch (e) { console.error(e); ok('run finished', false); } finally { await br?.close(); srv.kill(); }
console.log(`${results.filter(Boolean).length}/${results.length} passed`); process.exit(results.every(Boolean) ? 0 : 1);
