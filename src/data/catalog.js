import { importedProducts } from './catalogImported.js';
import { SELLS_OWN } from './storeConfig.js';
import { earningUrl } from '../lib/affiliate.js';
/*
  SHONOWEAR PRODUCT CATALOG — Phase 3
  ─────────────────────────────────────────────────────────────
  category: 'top' | 'bottom' | 'footwear' | 'outerwear' | 'set' | 'accessory'

  Every product has a dominant color tag for AI color-harmony scoring.
  One word, lowercase: white, black, grey, navy, beige, olive, indigo,
  brown, multicolour, silver.

  HOW TO ADD MORE PRODUCTS:
  Copy any object, give it a unique id, set the right category,
  add a color tag, and paste the plain product page address as affiliateUrl (your IDs are added for you).

  TWO KINDS OF PRODUCT
  1. Affiliate (default): has affiliateUrl + platform ('Amazon' | 'Myntra'). The customer buys on that store.
  2. Own stock: set  fulfilment: 'own',  platform: 'Shonowear',  and  sizes: { S: 10, M: 4 }  (units in stock per size).
     No affiliateUrl. Customers pay on your site. Use { 'One size': 12 } for items without sizes.
     Stock here is the TOTAL you hold. Sold and reserved units are tracked in the database, so
     after restocking, raise the number here and redeploy.
  More optional fields:
    images: ['https://…', 'https://…']   extra photos for the gallery (the first should match `image`)
    colorGroup: 'boxy-tee'               give the same text to each colour of one design; swatches link them
    addedAt: '2026-11-08'                shows a "New" badge for 30 days and powers the Newest sort
    sizeChart: 'tops' | 'bottoms' | 'footwear' | { title, columns: ['Chest','Length'], rows: { S: [91, 68] } }
                                         overrides the general size guide (always prefer your own measurements)
  Optional  mrp: 1999  (integer, the real printed price). When it is above price, the card shows the strike-through price and % off.
  Only add it if it is true: a made-up "original price" is misleading and illegal in many places.
  Products with  sample: true  are for testing checkout only and BLOCK the launch check. Delete them before going live.

  HOW TO GET AFFILIATE LINKS:
  Paste the normal product page address. Your Amazon tag and Myntra network link are added from src/data/affiliateConfig.js.
  A ready-made network tracking link also works and is left alone.
  Amazon prices are never shown (Amazon's rules); `price` is still needed, as a rough figure for matching budgets.
*/

const products = [

  /* ── STREETWEAR TOPS ── */
  {
    id: 'sw-001',
    name: 'Oversized Drop-Shoulder Printed Tee',
    brand: 'LEOTUDE',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop',
    price: 343,
    affiliateUrl: 'https://www.amazon.in/dp/B0DYV42D18',
    platform: 'Amazon',
    tags: ['streetwear', 'casual', 'festival', 'low', 'black', 'oversized'],
    explanation: 'The dropped shoulder creates width at the top, balancing your frame naturally.',
  },
  {
    id: 'sw-003',
    name: 'Pullover Hoodie',
    brand: 'Tagas',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=500&fit=crop',
    price: 679,
    affiliateUrl: 'https://www.amazon.in/dp/B0DHS6D4ZY',
    platform: 'Amazon',
    tags: ['streetwear', 'casual', 'festival', 'low', 'beige', 'oversized', 'graphic'],
    explanation: 'A hoodie anchors the whole outfit: relaxed, warm and easy to layer.',
  },
  {
    id: 'sw-005',
    name: 'Acid-Wash Oversized Print Tee',
    brand: 'Veirdo',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400&h=500&fit=crop',
    price: 649,
    affiliateUrl: 'https://www.amazon.in/dp/B0F3P3TDGM',
    platform: 'Amazon',
    tags: ['streetwear', 'bold', 'casual', 'festival', 'low', 'olive', 'oversized'],
    explanation: 'Acid-wash texture adds visual complexity without any extra effort.',
  },

  /* ── STREETWEAR BOTTOMS ── */
  {
    id: 'sw-002',
    name: 'Cargo Jogger Trousers',
    brand: 'Highlander',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop',
    price: 379,
    affiliateUrl: 'https://www.amazon.in/dp/B0F2TYS2TF',
    platform: 'Amazon',
    tags: ['streetwear', 'casual', 'festival', 'low', 'beige', 'tapered'],
    explanation: 'Cargo joggers add visual weight at the bottom for a grounded streetwear look.',
  },
  {
    id: 'sw-006',
    name: 'Men’s Track Pants',
    brand: 'adidas',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=500&fit=crop',
    price: 1109,
    affiliateUrl: 'https://www.amazon.in/dp/B0H1HXT7KD',
    platform: 'Amazon',
    tags: ['streetwear', 'bold', 'casual', 'festival', 'low', 'mid', 'black', 'tapered'],
    explanation: 'A clean athletic line that keeps attention on the top half.',
  },

  /* ── STREETWEAR FOOTWEAR ── */
  {
    id: 'sw-004',
    name: 'Chuck Taylor All Star Sneakers',
    brand: 'Converse',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=400&h=500&fit=crop',
    price: 4799,
    affiliateUrl: 'https://www.amazon.in/dp/B000LFG274',
    platform: 'Amazon',
    tags: ['streetwear', 'casual', 'festival', 'mid', 'high', 'black', 'high-top'],
    explanation: 'High-tops add height and a clean finishing line to any streetwear outfit.',
  },
  {
    id: 'sw-007',
    name: 'RS-X Xeno Chunky Sneakers',
    brand: 'PUMA',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1608667508764-33cf0726b13a?w=400&h=500&fit=crop',
    price: 3499,
    affiliateUrl: 'https://www.amazon.in/dp/B0GPT6VRW6',
    platform: 'Amazon',
    tags: ['streetwear', 'bold', 'casual', 'festival', 'mid', 'black', 'chunky'],
    explanation: 'Chunky soles add visual weight at the base, grounding a bold look.',
  },

  /* ── MINIMAL TOPS ── */
  {
    id: 'mn-003',
    name: 'White Oxford-Weave Shirt',
    brand: 'SaintX',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&h=500&fit=crop',
    price: 599,
    affiliateUrl: 'https://www.amazon.in/dp/B0GFF49QJC',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'work', 'low', 'white', 'slim'],
    explanation: 'A white Oxford shirt is the cleanest canvas in menswear.',
  },
  {
    id: 'mn-005',
    name: 'Crew-Neck Cotton Tee',
    brand: 'Levi’s',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop',
    price: 421,
    affiliateUrl: 'https://www.amazon.in/dp/B07XFMDXY4',
    platform: 'Amazon',
    tags: ['minimal', 'casual', 'low', 'grey', 'slim'],
    explanation: 'The slim cut traces the body without clinging — effortlessly clean.',
  },
  {
    id: 'mn-006',
    name: 'Cotton-Linen Half-Sleeve Shirt',
    brand: 'ACCOX',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=400&h=500&fit=crop',
    price: 497,
    affiliateUrl: 'https://www.amazon.in/dp/B0B8Z3TMV7',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'casual', 'datenight', 'low', 'white', 'regular'],
    explanation: 'Linen breathes well and drapes with natural ease — zero maintenance, full look.',
  },

  /* ── OUTERWEAR ── */
  {
    id: 'mn-001',
    name: 'Linen-Blend Summer Blazer',
    brand: 'SaintX',
    category: 'outerwear',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=500&fit=crop',
    price: 2499,
    affiliateUrl: 'https://www.amazon.in/dp/B0GSGRB4BR',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'datenight', 'work', 'mid', 'beige', 'slim'],
    explanation: 'A slim-fit blazer creates a clean vertical line that elongates the silhouette.',
  },
  {
    id: 'bd-003',
    name: 'Satin Bomber Jacket',
    brand: 'Marks & Spencer',
    category: 'outerwear',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop',
    price: 5162,
    affiliateUrl: 'https://www.amazon.in/dp/B0FSRXBT6Z',
    platform: 'Amazon',
    tags: ['bold', 'streetwear', 'festival', 'datenight', 'mid', 'high', 'olive', 'oversized'],
    explanation: 'A satin bomber makes even basic jeans look intentional.',
  },

  /* ── BOTTOMS ── */
  {
    id: 'mn-002',
    name: 'Straight-Fit Chino Trousers',
    brand: 'Vogaan',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=500&fit=crop',
    price: 699,
    affiliateUrl: 'https://www.amazon.in/dp/B0GQ3QKVT9',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'work', 'datenight', 'low', 'beige', 'straight'],
    explanation: 'Straight-cut chinos hit the sweet spot between casual and formal.',
  },
  {
    id: 'cl-001',
    name: 'Slim-Fit Formal Trousers',
    brand: 'Peter England',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=400&h=500&fit=crop',
    price: 1079,
    affiliateUrl: 'https://www.amazon.in/dp/B0CYPRQSMZ',
    platform: 'Amazon',
    tags: ['classic', 'work', 'datenight', 'low', 'mid', 'black', 'slim'],
    explanation: 'Slim formal trousers define the leg line and create a polished look.',
  },
  {
    id: 'cl-003',
    name: '505 Straight-Fit Jeans',
    brand: 'Levi’s',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop',
    price: 1973,
    affiliateUrl: 'https://www.amazon.in/dp/B0FKH5XVJQ',
    platform: 'Amazon',
    tags: ['classic', 'casual', 'datenight', 'mid', 'indigo', 'straight'],
    explanation: 'Raw denim straight-legs are the gold standard of classic casual.',
  },
  {
    id: 'bd-004',
    name: 'Wide-Leg Korean Trousers',
    brand: 'KOTTY',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=500&fit=crop',
    price: 540,
    affiliateUrl: 'https://www.amazon.in/dp/B0GQLPQDQ6',
    platform: 'Amazon',
    tags: ['bold', 'casual', 'festival', 'low', 'beige', 'wide'],
    explanation: 'A wide leg gives the outfit shape and movement without trying hard.',
  },

  /* ── FOOTWEAR ── */
  {
    id: 'mn-004',
    name: 'Leather Derby Shoes',
    brand: 'Red Chief',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=400&h=500&fit=crop',
    price: 1577,
    affiliateUrl: 'https://www.amazon.in/dp/B0BD5QGR13',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'work', 'datenight', 'low', 'mid', 'black', 'slim'],
    explanation: 'Clean leather Derbies ground the minimal aesthetic perfectly.',
  },
  {
    id: 'cl-004',
    name: 'Chelsea Boots',
    brand: 'Red Tape',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=400&h=500&fit=crop',
    price: 1627,
    affiliateUrl: 'https://www.amazon.in/dp/B0HK1H36KG',
    platform: 'Amazon',
    tags: ['classic', 'casual', 'datenight', 'work', 'mid', 'black', 'slim'],
    explanation: 'Chelsea boots elevate any outfit from the ground up.',
  },
  {
    id: 'cl-005',
    name: 'Smashic Low-Top Sneakers',
    brand: 'PUMA',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=400&h=500&fit=crop',
    price: 1569,
    affiliateUrl: 'https://www.amazon.in/dp/B0BSLKJPXV',
    platform: 'Amazon',
    tags: ['minimal', 'classic', 'casual', 'low', 'mid', 'white', 'slim'],
    explanation: 'White leather sneakers are the cleanest finishing piece for any minimal look.',
  },

  /* ── CLASSIC KNITS ── */
  {
    id: 'cl-002',
    name: 'Merino Wool Crew-Neck Sweater',
    brand: 'Van Heusen',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=400&h=500&fit=crop',
    price: 1624,
    affiliateUrl: 'https://www.amazon.in/dp/B09NNM2T76',
    platform: 'Amazon',
    tags: ['classic', 'casual', 'work', 'datenight', 'mid', 'navy', 'slim'],
    explanation: 'A merino crew-neck is the most versatile piece in a classic wardrobe.',
  },

  /* ── BOLD SETS ── */
  {
    id: 'bd-001',
    name: 'Co-ord Set: Printed Shirt + Shorts',
    brand: 'GRECIILOOKS',
    category: 'set',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop',
    price: 649,
    affiliateUrl: 'https://www.amazon.in/dp/B0FSZQKCZ6',
    platform: 'Amazon',
    tags: ['bold', 'casual', 'festival', 'datenight', 'low', 'white', 'regular'],
    explanation: 'Matching coord sets create a cohesive, intentional silhouette effortlessly.',
  },

  /* ── ACCESSORIES ── */
  {
    id: 'bd-002',
    name: 'Pendant Chain + Leather Bracelet Set',
    brand: 'Fashion Frill',
    category: 'accessory',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=500&fit=crop',
    price: 299,
    affiliateUrl: 'https://www.amazon.in/dp/B0CTQ4Q26Z',
    platform: 'Amazon',
    tags: ['bold', 'streetwear', 'festival', 'casual', 'low', 'silver', 'statement'],
    explanation: 'A pendant and bracelet add one sharp detail to a plain outfit.',
  },

  /* ── OWN STOCK (SAMPLES — delete before launch) ── */
  {
    id: 'own-sample-tee',
    name: '[SAMPLE] Heavyweight Boxy Tee',
    brand: 'Shonowear',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1622445275576-721325763afe?w=400&h=500&fit=crop',
    ],
    colorGroup: 'sample-boxy-tee',
    addedAt: '2026-11-08',
    price: 599,
    fulfilment: 'own',
    sample: true,
    platform: 'Shonowear',
    sizes: { S: 5, M: 8, L: 8, XL: 3 },
    tags: ['streetwear', 'minimal', 'casual', 'low', 'mid', 'black', 'oversized'],
    explanation: 'Sample product used to test checkout. Replace with your own.',
  },
  {
    id: 'own-sample-tee-white',
    name: '[SAMPLE] Heavyweight Boxy Tee',
    brand: 'Shonowear',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1622445275576-721325763afe?w=400&h=500&fit=crop',
    colorGroup: 'sample-boxy-tee',
    addedAt: '2026-11-08',
    price: 599,
    fulfilment: 'own',
    sample: true,
    platform: 'Shonowear',
    sizes: { S: 0, M: 3, L: 6, XL: 2 },
    tags: ['streetwear', 'minimal', 'casual', 'low', 'mid', 'white', 'oversized'],
    explanation: 'Sample colour variant (S is sold out on purpose, to test the waitlist). Replace with your own.',
  },
  {
    id: 'own-sample-pants',
    name: '[SAMPLE] Relaxed Cargo Pants',
    brand: 'Shonowear',
    category: 'bottom',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop',
    price: 1299,
    fulfilment: 'own',
    sample: true,
    platform: 'Shonowear',
    sizes: { '30': 4, '32': 6, '34': 4, '36': 2 },
    tags: ['streetwear', 'casual', 'festival', 'mid', 'olive', 'relaxed'],
    explanation: 'Sample product used to test checkout. Replace with your own.',
  },
  {
    id: 'own-sample-cap',
    name: '[SAMPLE] Embroidered Cap',
    brand: 'Shonowear',
    category: 'accessory',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&h=500&fit=crop',
    price: 399,
    fulfilment: 'own',
    sample: true,
    platform: 'Shonowear',
    sizes: { 'One size': 2 },
    tags: ['streetwear', 'casual', 'low', 'black', 'statement'],
    explanation: 'Sample product used to test checkout (only 2 in stock, handy for testing sell-out).',
  },
  {
    id: 'own-sample-hoodie',
    name: '[SAMPLE] Pre-order Heavy Hoodie',
    brand: 'Shonowear',
    category: 'top',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=500&fit=crop',
    price: 1799,
    fulfilment: 'own',
    sample: true,
    platform: 'Shonowear',
    sizes: { M: 10, L: 10, XL: 5 },
    preorder: { shipsOn: '2099-12-31' },
    addedAt: '2026-11-10',
    sizeChart: 'tops',
    tags: ['streetwear', 'casual', 'winter', 'high', 'black', 'oversized'],
    explanation: 'Sample pre-order: stock counts are the number of pre-orders you will take per size. Replace with your own.',
  },
  ...importedProducts,
];

/** What the site and the server use: affiliate links carry your IDs, and own-stock items appear only when STORE.sellOwnStock is on. */
export const catalog = products
  .filter(p => SELLS_OWN || p.fulfilment !== 'own')
  .map(p => (p.affiliateUrl ? { ...p, affiliateUrl: earningUrl(p) } : p));
