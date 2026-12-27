/* SHONOWEAR — content pages. Edit the text freely; it is plain data. `body` uses the small markdown subset described in src/lib/miniMd.jsx. */
import { AMAZON_STATEMENT } from '../lib/affiliate.js';
import { SELLS_OWN } from './storeConfig.js';

const SHOP_PAGES = {
  about: {
    path: '/about', title: 'About Shonowear',
    description: 'Shonowear is an Indian streetwear label and outfit stylist: heavyweight basics, honest prices, and outfits built around your frame and budget.',
    body: `## What we do
Shonowear makes simple, heavyweight streetwear basics and helps you put outfits together around your build, skin tone and budget. The stylist is free and needs no account.

## How we work
- Our own pieces are priced in plain rupees, GST included. No fake "was" prices: a strike-through price only appears when it is a real earlier price.
- Stock is counted per size, so a size you can add to your bag is a size we have.
- Items from other brands are affiliate links. We say so on the product, and the price is the one that store shows.

## Contact
Write to us any time. We reply within 2 business days.`,
  },
  faq: {
    path: '/faq', title: 'Help and FAQ',
    description: 'Answers about sizing, delivery, cash on delivery, returns, exchanges, gift cards and payments at Shonowear.',
    faq: [
      ['How do I find my size?', 'Open any product we ship and use "Find my size": enter your height and weight and it suggests a size from the size chart.'],
      ['How long does delivery take?', 'Most orders reach you in 3 to 7 working days. The estimate on the product page uses your pincode. Pre-order items ship on the date shown on the product.'],
      ['Do you offer cash on delivery?', 'Yes, on orders up to the limit shown at checkout, for a small fee. Gift cards and pre-orders must be paid online.'],
      ['How do returns and exchanges work?', 'Sign in to My account, choose the delivered order, and ask for a return or a size exchange within the return window. We email you at every step.'],
      ['When do I get my refund?', 'After we receive the item. Online payments go back to the original payment method; banks can take 5 to 7 business days. Cash on delivery refunds are sent by UPI or bank transfer.'],
      ['Is my payment safe?', 'Payments are handled by Razorpay. We never see or store your card or UPI details.'],
      ['How do gift cards work?', 'Buy one on the Gift cards page. The code is emailed to the recipient and can be used at checkout for 12 months, on this store only.'],
      ['I did not get my sign-in email.', 'Check your spam folder, then ask for a new link. A link works once and lasts 15 minutes.'],
    ],
  },
  care: {
    path: '/care', title: 'Care guide',
    description: 'How to wash and care for heavyweight cotton tees, hoodies, denim and sneakers so they last.',
    body: `## Heavyweight cotton tees and hoodies
- Wash inside out in cold water with a gentle cycle.
- Dry in the shade. Direct sun fades dark colours.
- Avoid high-heat dryers: they cause most shrinkage.

## Denim and cargos
- Wash less often, and inside out, to keep the colour.
- Cold wash, and hang to dry.

## Sneakers
- Brush off dust, then clean with a damp cloth and mild soap.
- Stuff with paper and dry in the shade, never on a heater.

## Printed and embroidered pieces
- Wash inside out, and iron on the reverse side.`,
  },
};

/* Shown instead while STORE.sellOwnStock is false, so the site never promises delivery, COD or returns that nobody handles. */
const AFFILIATE_PAGES = {
  about: {
    ...SHOP_PAGES.about,
    description: 'Shonowear is a free outfit stylist for India: complete looks built around your frame, occasion and budget, with links to buy each piece.',
    body: `## What we do
Shonowear helps you put outfits together around your build, skin tone and budget. The stylist is free and needs no account.

## How we make money
- Products on this site are sold by Amazon and Myntra. We link to them.
- If you buy through our links, the store may pay us a commission. You pay the same price.
${AMAZON_STATEMENT ? `- ${AMAZON_STATEMENT}\n` : ''}
## What we show
- Prices and stock belong to the store. For Amazon items we send you there to see the live price.
- We do not publish made-up ratings, discounts or reviews.`,
  },
  faq: {
    ...SHOP_PAGES.faq,
    description: 'How Shonowear works: buying through Amazon and Myntra, delivery, returns, prices and the free outfit stylist.',
    faq: [
      ['Who do I buy from?', 'From Amazon or Myntra. The button on each product takes you to the store, and you pay there.'],
      ['Who handles delivery, returns and refunds?', 'The store you bought from, under its own policy. Check your orders in that store\'s app.'],
      ['Do I pay more by using your links?', 'No. The store may pay us a commission, at no extra cost to you.'],
      ['Why is there no price on some items?', 'Amazon prices change often, so we send you to Amazon to see the live one.'],
      ['How do I find my size?', 'Use the size chart on the store\'s product page. Sizes differ between brands, so check it each time.'],
      ['What does the bag do?', 'It keeps your picks together on this device. You still buy each piece on its own store.'],
      ['Is the stylist free?', 'Yes, and it needs no account. It is a set of styling rules matched to our catalogue. Your photo never leaves your device.'],
    ],
  },
  care: SHOP_PAGES.care,
};

export const PAGES = SELLS_OWN ? SHOP_PAGES : AFFILIATE_PAGES;
