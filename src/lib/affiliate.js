/* SHONOWEAR: turns a plain store link into one that earns, and says which prices we may show. Pure, no I/O. */
import { AFFILIATE } from '../data/affiliateConfig.js';

export const validTag = (t) => typeof t === 'string' && /^[a-z0-9][a-z0-9-]*-21$/i.test(t) && !/^YOUR-/i.test(t) && t !== 'shonowear-21';
export const validTemplate = (t) => typeof t === 'string' && /^https:\/\/[^\s]+$/.test(t) && t.includes('{url}') && !/YOUR-ID|NETWORK-ADDRESS/.test(t);
const hostIs = (u, d) => u.hostname === d || u.hostname.endsWith(`.${d}`);

/** The link a shopper follows. An unset tag is removed, never left as a placeholder that could belong to somebody else. */
export function earningUrl(p, cfg = AFFILIATE) {
  if (!p?.affiliateUrl) return null;
  let u;
  try { u = new URL(p.affiliateUrl); } catch { return p.affiliateUrl; }
  if (hostIs(u, 'amazon.in')) {
    if (validTag(cfg.amazonTag)) u.searchParams.set('tag', cfg.amazonTag); else u.searchParams.delete('tag');
    return u.toString();
  }
  if (hostIs(u, 'myntra.com') && validTemplate(cfg.myntraTemplate)) {
    return cfg.myntraTemplate.replaceAll('{url}', () => encodeURIComponent(u.toString())).replaceAll('{id}', () => encodeURIComponent(p.id));
  }
  return u.toString();        // already a network tracking link, or not set up yet
}

/** True when a click on this link can pay a commission. */
export function earns(url) {
  try {
    const u = new URL(url);
    if (hostIs(u, 'amazon.in')) return validTag(u.searchParams.get('tag'));
    return !hostIs(u, 'myntra.com');
  } catch { return false; }
}

/** Amazon only allows prices that come live from its own API, so a typed-in Amazon price is used for budget matching and never shown. */
export const showsPrice = (p) => p?.platform !== 'Amazon';
export const allPriced = (items) => items.every(showsPrice);
/** AI pictures (/p/ai-…) and Unsplash photos stand in for the real product, and the page says so. */
export const isAiPhoto = (p) => /^\/p\/ai-/.test(p?.image || '');
export const isStylePhoto = (p) => p?.fulfilment !== 'own' && (isAiPhoto(p) || /images\.unsplash\.com/.test(p?.image || ''));
/** Amazon's required wording. Empty until a real tag is set, because until then it would not be true. */
export const AMAZON_STATEMENT = validTag(AFFILIATE.amazonTag) ? 'As an Amazon Associate I earn from qualifying purchases.' : '';
