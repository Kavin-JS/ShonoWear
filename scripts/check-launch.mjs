// Run before going live:  npm run check:launch
// Fails on anything that would make the site look finished while earning nothing.
import fs from 'node:fs';
import { catalog } from '../src/data/catalog.js';
import { SELLS_OWN, hasPlaceholders } from '../src/data/storeConfig.js';
import { earns, isStylePhoto } from '../src/lib/affiliate.js';

const problems = [];
const warn = [];

const affiliate = catalog.filter(p => p.fulfilment !== 'own');
const amazon = affiliate.filter(p => p.platform === 'Amazon' && !earns(p.affiliateUrl));
if (amazon.length) problems.push(`${amazon.length} Amazon links earn nothing yet. Set amazonTag in src/data/affiliateConfig.js to your real Associates tag.`);
const myntra = affiliate.filter(p => p.platform === 'Myntra' && !earns(p.affiliateUrl));
if (myntra.length) problems.push(`${myntra.length} Myntra links earn nothing yet. Set myntraTemplate in src/data/affiliateConfig.js, or paste tracking links into those products.`);
const searches = affiliate.filter(p => /amazon\.in\/s\?|myntra\.com\/[^?]*\?rawQuery=/.test(decodeURIComponent(p.affiliateUrl)));
if (searches.length) problems.push(`${searches.length} products link to a search page. They are the sample catalogue: replace them with real product pages.`);
const stock = affiliate.filter(isStylePhoto);
if (stock.length) warn.push(`${stock.length} products use a stock photo. The product page says so, but a real photo sells better. Do not copy photos from Amazon: its rules forbid it.`);

import { COUPONS } from '../server/couponsConfig.js';
import { FLASH_SALES } from '../src/data/offers.js';
const sampleCoupons = COUPONS.filter(c => c.sample && c.active);
if (SELLS_OWN && sampleCoupons.length) problems.push(`Sample coupon codes are still in server/couponsConfig.js (${sampleCoupons.map(c => c.code).join(', ')}). Replace them with your own or set active: false.`);
const sampleSales = FLASH_SALES.filter(x => x.sample);
if (SELLS_OWN && sampleSales.length) problems.push(`A sample flash sale is still in src/data/offers.js (${sampleSales.map(x => x.id).join(', ')}). Remove it.`);
import { LOOKS } from '../src/data/looks.js';
const ids = new Set(catalog.map(p => p.id));
for (const l of LOOKS) { const dead = l.items.filter(i => !ids.has(i) && (SELLS_OWN || !i.startsWith('own-'))); if (dead.length) warn.push(`Look "${l.slug}" in src/data/looks.js uses products that no longer exist (${dead.join(', ')}). Edit or delete it; looks with fewer than 2 products are hidden automatically.`); }
const samples = catalog.filter(p => p.sample);
if (samples.length) problems.push(`${samples.length} SAMPLE products are still in the catalogue (${samples.map(p => p.id).join(', ')}). Delete them or customers could pay for products that don't exist.`);
if (hasPlaceholders()) problems.push(SELLS_OWN ? 'src/data/storeConfig.js still contains YOUR… placeholders (legal name, address, support email). Payment gateways and the law require real details.' : 'supportEmail in src/data/storeConfig.js is still a placeholder. Set an address you read, so shoppers and Amazon can reach you.');
if (SELLS_OWN && !catalog.some(p => p.fulfilment === 'own' && !p.sample)) warn.push('No real own-stock products yet: checkout will have nothing to sell. That is fine if you only want affiliate links.');
if (!fs.existsSync('public/og-image.jpg')) problems.push('public/og-image.jpg is missing (used for link previews).');
const privacy = fs.readFileSync('src/pages/Privacy.jsx', 'utf8');
if (/hello@shonowear\.com/.test(privacy)) warn.push('Privacy page lists hello@shonowear.com. Make sure you can receive mail at that address.');
if (/shonowear\.com/.test(fs.readFileSync('index.html', 'utf8'))) warn.push('index.html references shonowear.com. Make sure that is your real domain.');

for (const w of warn) console.log('⚠ ' + w);
if (problems.length) { console.error(problems.map(p => '✗ ' + p).join('\n')); process.exit(1); }
console.log('Launch check passed');
