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

  // ── things that float at the bottom must never sit on top of each other (banner, chat, buy bar, tab bar, toast) ──
  const covered = (pg) => pg.evaluate(() => {
    const fixed = (e) => { for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') return true; return false; };
    const name = (e) => (e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 30), out = [];
    for (const e of document.querySelectorAll('button, a[href]')) {
      const q = e.getBoundingClientRect(), c = getComputedStyle(e);
      if (!q.width || c.visibility === 'hidden' || !fixed(e)) continue;
      for (const f of [0.15, 0.5, 0.85]) {
        const t = document.elementFromPoint(q.left + q.width * f, q.top + q.height / 2);
        if (!t || !(e.contains(t) || t.contains(e))) { out.push(`${name(e)} is under ${t ? name(t.closest('button,a,div') || t) : 'the screen edge'}`); break; }
      }
    }
    return out;
  });
  const clash = [];
  for (const width of [360, 390, 700, 768, 900, 1280]) {
    const c2 = await br.newContext({ viewport: { width, height: 800 } });
    await c2.route(/images\.unsplash\.com/, r => r.fulfill({ contentType: 'image/svg+xml', body: PIC }));
    for (const path of ['/', '/shop', '/product/sw-001']) {
      const q = await c2.newPage(); await q.goto(B + path); await q.waitForSelector('h1'); await q.waitForTimeout(600);
      (await covered(q)).forEach(x => clash.push(`${path} at ${width}px: ${x}`));
      if (path === '/product/sw-001') { await q.getByRole('button', { name: /to wishlist/ }).first().click(); await q.waitForTimeout(300); (await covered(q)).forEach(x => clash.push(`${path} at ${width}px with a toast: ${x}`)); }
      await q.close();
    }
    const q = await c2.newPage(); await q.goto(B + '/'); await q.waitForTimeout(400);
    const done = await q.getByRole('button', { name: 'Got it' }).click({ timeout: 2000 }).then(() => q.reload()).then(() => q.waitForTimeout(400)).then(() => q.getByRole('region', { name: 'Privacy notice' }).count()).catch(() => -1);
    if (done !== 0) clash.push(`"Got it" does not close the notice at ${width}px`);
    await c2.close();
  }
  clash.slice(0, 12).forEach(x => console.log('   ', x)); ok('nothing at the bottom of the screen overlaps', !clash.length);

  // ── quick view opens over the whole page, not inside the card ──
  await p.goto(B + '/shop'); await p.locator('article').first().hover(); await p.getByRole('button', { name: /^Quick view/ }).first().click(); await p.waitForTimeout(500);
  const qv = await p.getByRole('dialog', { name: /^Quick view/ }).boundingBox(); ok('quick view covers the page', qv && qv.x === 0 && qv.y === 0 && qv.width >= 1260 && qv.height >= 890);
  await p.keyboard.press('Escape');

  // ── every button uses the site's own look and font ──
  const plain = [];
  for (const path of ['/', '/build?top=sw-001&bottom=sw-002', '/upload', '/bag', '/wishlist']) {
    await m.goto(B + path); await m.waitForSelector('h1'); await m.waitForTimeout(400);
    (await m.locator('button, input, select').evaluateAll(els => els.filter(e => e.offsetWidth > 1 && e.getAttribute('aria-hidden') !== 'true' && (!/Poppins/.test(getComputedStyle(e).fontFamily) || /outset|inset/.test(getComputedStyle(e).borderTopStyle))).map(e => e.innerText || e.placeholder || e.type))).forEach(x => plain.push(`${path}: ${x}`));
    const foot = await m.locator('footer .container').first().evaluate(e => parseFloat(getComputedStyle(e).paddingLeft)); if (foot < 12) plain.push(`${path}: footer touches the screen edge`);
  }
  plain.slice(0, 10).forEach(x => console.log('   ', x)); ok('buttons, fields and footer are styled', !plain.length);

  // ── pages for things we do not sell yet send people to the FAQ ──
  await m.goto(B + '/admin'); await m.waitForTimeout(500); ok('admin fits a phone', await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const stray = [];
  for (const path of ['/account', '/checkout', '/gift-cards', '/track', '/policies/shipping', '/policies/returns']) { await p.goto(B + path); await p.waitForTimeout(300); if (!p.url().endsWith('/faq')) stray.push(path); }
  ok('shop-only pages lead to the FAQ', !stray.length); if (stray.length) console.log('   ', stray.join(' '));
  await p.goto(B + '/terms'); const legal = await p.locator('main').innerText(); await p.goto(B + '/privacy');
  ok('terms and privacy only describe what the site does', !/razorpay|gift card|ships from us|cash on delivery/i.test(legal + await p.locator('main').innerText()));

  // ── the whole stylist, start to finish ──
  await m.goto(B + '/upload'); await m.waitForSelector('h1');
  await m.getByRole('button', { name: 'Male', exact: true }).click(); await m.locator('input[type=number]').nth(0).fill('175'); await m.locator('input[type=number]').nth(1).fill('68');
  await m.getByRole('button', { name: /Athletic/ }).click(); await m.getByRole('button', { name: 'Medium Brown' }).click(); await m.getByRole('button', { name: /Next/i }).click();
  await m.getByRole('button', { name: /Streetwear/ }).click(); await m.getByRole('button', { name: /Casual/ }).click(); await m.getByRole('button', { name: /5,000 *\+|₹5,000\+/ }).first().click();
  await m.locator('button[type=submit]').last().click(); await m.waitForURL(/results/); await m.getByText('items in this outfit').first().waitFor({ timeout: 15000 });
  const [bought] = await Promise.all([m.context().waitForEvent('page'), m.locator('.card button', { hasText: /^Buy$/i }).first().click()]); await bought.waitForLoadState();
  ok('stylist: answers in, outfits out, buy opens the store', /amazon\.in|myntra\.com/.test(bought.url())); await bought.close();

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
