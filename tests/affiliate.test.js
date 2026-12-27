import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { earningUrl, earns, validTag, validTemplate, showsPrice } from '../src/lib/affiliate.js';
import { rowsToProducts } from '../src/lib/productCsv.js';

const amz = { id: 'a1', platform: 'Amazon', affiliateUrl: 'https://www.amazon.in/dp/B0TEST1234?tag=someoneelse-21&th=1' };
const myn = { id: 'm1', platform: 'Myntra', affiliateUrl: 'https://www.myntra.com/tshirts/x/y/123/buy?a=1&b=2' };
const cfg = { amazonTag: 'kavin-21', myntraTemplate: 'https://net.example/go?cid=9&subid={id}&url={url}' };

describe('earning links', () => {
  it('puts your tag on Amazon links, replacing any other, and keeps the rest', () => {
    const u = new URL(earningUrl(amz, cfg));
    expect(u.searchParams.getAll('tag')).toEqual(['kavin-21']); expect(u.searchParams.get('th')).toBe('1'); expect(u.pathname).toBe('/dp/B0TEST1234');
    expect(earns(u.toString())).toBe(true);
  });
  it('removes the tag instead of sending commission to a stranger when yours is not set', () => {
    for (const t of ['YOUR-TAG-21', '', 'shonowear-21', 'no-suffix']) expect(earningUrl(amz, { ...cfg, amazonTag: t })).not.toMatch(/tag=/);
  });
  it('wraps Myntra links in the network template, encoded so nothing is lost', () => {
    const u = new URL(earningUrl(myn, cfg));
    expect(u.hostname).toBe('net.example'); expect(u.searchParams.get('url')).toBe(myn.affiliateUrl); expect(u.searchParams.get('subid')).toBe('m1');
    expect(earns(u.toString())).toBe(true); expect(earns(earningUrl(myn, { ...cfg, myntraTemplate: '' }))).toBe(false);
  });
  it('leaves ready-made tracking links alone and is not fooled by look-alike hosts', () => {
    const t = 'https://track.example/abc?u=https%3A%2F%2Fwww.myntra.com%2F1';
    expect(earningUrl({ id: 'x', platform: 'Myntra', affiliateUrl: t }, cfg)).toBe(t);
    expect(earningUrl({ id: 'x', affiliateUrl: 'https://amazon.in.evil.com/x' }, cfg)).not.toMatch(/tag=/);
    expect(earningUrl({ id: 'own' }, cfg)).toBe(null);
  });
  it('checks the settings', () => {
    expect(validTag('kavin-21')).toBe(true); expect(validTag('YOUR-TAG-21')).toBe(false);
    expect(validTemplate(cfg.myntraTemplate)).toBe(true); expect(validTemplate('https://x.co/?a=1')).toBe(false); expect(validTemplate('http://x.co/{url}')).toBe(false);
  });
});

describe('affiliate CSV rows', () => {
  const head = 'id,name,brand,category,price,image,link,platform,tags\n';
  const row = (link, platform = '') => rowsToProducts(`${head}tee-one,Plain black tee,Acme,top,499,https://x.co/a.jpg,${link},${platform},casual|black`);
  it('imports without sizes and detects the store', () => {
    const { products, errors } = row('https://www.amazon.in/dp/B0TEST1234');
    expect(errors).toEqual([]); expect(products[0]).toMatchObject({ platform: 'Amazon', affiliateUrl: 'https://www.amazon.in/dp/B0TEST1234' });
    expect(products[0].fulfilment).toBeUndefined(); expect(products[0].sizes).toBeUndefined();
    expect(row('https://track.example/x', 'Myntra').products[0].platform).toBe('Myntra');
  });
  it('refuses short Amazon links and unknown stores', () => {
    expect(row('https://amzn.to/abc', 'Amazon').errors.join()).toMatch(/full amazon.in/); expect(row('https://track.example/x').errors.join()).toMatch(/platform must be/);
  });
});

describe('affiliate-only mode (the live setting)', () => {
  beforeEach(() => { vi.stubEnv('VITE_SELL_OWN', ''); vi.resetModules(); });
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
  it('hides everything we would have to ship', async () => {
    const { catalog } = await import('../src/data/catalog.js');
    expect(catalog.length).toBeGreaterThan(10); expect(catalog.some(p => p.fulfilment === 'own' || p.sample)).toBe(false);
    const { publicPaths, metaFor } = await import('../src/lib/seoMeta.js');
    const paths = publicPaths();
    for (const p of ['/gift-cards', '/policies/shipping', '/policies/returns']) expect(paths).not.toContain(p);
    for (const p of paths) expect(JSON.stringify(metaFor(p)), p).not.toMatch(/[Cc]ash on delivery|[Gg]ift card|YOUR|\[SAMPLE\]/);
  });
  it('never prints an Amazon price in search data', async () => {
    const { catalog } = await import('../src/data/catalog.js'); const { metaFor } = await import('../src/lib/seoMeta.js');
    for (const p of catalog.filter(x => !showsPrice(x))) expect(JSON.stringify(metaFor(`/product/${p.id}`))).not.toMatch(/₹|"price"/);
  });
  it('the assistant sends order questions to the store', async () => {
    const { localReply } = await import('../src/lib/localStylist.js');
    for (const q of ['do you have cod', 'return policy', 'where is my order']) expect(localReply(q).reply).toMatch(/Amazon or Myntra/);
  });
  it('the server refuses gift cards and own-stock orders', async () => {
    const { STORE } = await import('../src/data/storeConfig.js');
    expect(STORE.giftCards.enabled).toBe(false); expect(STORE.cod.enabled).toBe(false);
  });
  it('admin funnel counts clicks to the stores', async () => {
    const { recordEvent, funnel } = await import('../server/analytics.js');
    await recordEvent({ e: 'buy_click', id: 'sw-001' });
    const f = await funnel({ days: 2 });
    expect(f.steps[1]).toEqual(['Clicks to Amazon or Myntra', 1]); expect(f.products[0]).toMatchObject({ id: 'sw-001', buys: 1 });
  });
  it('asking for sneakers brings sneakers, not other shoes', async () => {
    const { localReply } = await import('../src/lib/localStylist.js');
    const { products } = localReply('sneakers under 5000');
    expect(products.length).toBeGreaterThan(0); for (const p of products) expect(p.name).toMatch(/sneaker/i);
    expect(localReply('boots').products.every(p => /boot/i.test(p.name))).toBe(true);
  });
});

describe('newsletter form', () => {
  afterEach(() => vi.unstubAllEnvs());
  const ask = async (env) => {
    for (const k of ['RESEND_API_KEY', 'RESEND_AUDIENCE_ID', 'MAILCHIMP_API_KEY', 'MAILCHIMP_LIST_ID']) vi.stubEnv(k, '');
    for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
    vi.resetModules();
    const { default: h } = await import('../api/config.js'); let body;
    const res = { setHeader() {}, status() { return res; }, json(b) { body = b; return res; }, end() { return res; } };
    await h({ method: 'GET', headers: {}, query: {}, socket: {} }, res); return body.signupsEnabled;
  };
  it('stays hidden on the live site until an email provider is set', async () => {
    const up = { VERCEL_ENV: 'production', UPSTASH_REDIS_REST_URL: '', UPSTASH_REDIS_REST_TOKEN: '' };
    expect(await ask(up)).toBe(false);
    expect(await ask({ VERCEL_ENV: 'preview' })).toBe(true);
  });
});
