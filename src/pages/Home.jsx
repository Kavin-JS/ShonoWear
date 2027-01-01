import { useState } from 'react';
import { Analytics } from '../lib/analytics.js';
import { Link } from 'react-router-dom';
import Film from '../components/Film.jsx';
import Rail from '../components/Rail.jsx';
import RecentlyViewed from '../components/RecentlyViewed.jsx';
import { Truck, Shield, Return, Rupee } from '../components/Icons.jsx';
import { catalog } from '../data/catalog.js';
import { collections } from '../data/collections.js';
import { STORE, SELLS_OWN } from '../data/storeConfig.js';
import { showsPrice } from '../lib/affiliate.js';
import { CATEGORY_LABELS } from '../lib/shopFilters.js';
import { inr } from '../lib/store.js';
import { saleFor } from '../lib/offers.js';
import InstagramStrip from '../components/InstagramStrip.jsx';
import { Countdown } from '../components/Price.jsx';
import { useCheckoutConfig } from '../lib/checkoutConfig.js';
import { useT } from '../i18n/index.jsx';
import Reveal from '../components/Reveal.jsx';
import { LookCard } from './Looks.jsx';
import { activeLooks } from '../lib/looks.js';
import Img from '../components/Img.jsx';

// Sign-ups go to our own /api/subscribe (Mailchimp or Resend, see README).
const FORM_ENDPOINT = '/api/subscribe';

function EmailCapture() {
  const [email, setEmail]     = useState('');
  const [status, setStatus]   = useState('idle'); // idle | loading | done | error
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [errMsg, setErrMsg]     = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setStatus('loading');
    setErrMsg('');
    // Honeypot: real users never see or fill this field; bots often do.
    const website = new FormData(e.currentTarget).get('website') || '';
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrMsg(data.error || '');
        throw new Error('subscribe failed');
      }
      setNeedsConfirm(Boolean(data.confirm));
      setStatus('done');
      Analytics.emailSubscribed();
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '10px',
        padding: '14px 24px', background: 'rgba(232,21,58,0.1)',
        border: '1px solid rgba(232,21,58,0.3)', borderRadius: '4px',
        fontSize: '13px', color: 'var(--text)',
      }}>
        <span style={{ color: 'var(--red-text)' }}>✓</span>{' '}
        {needsConfirm ? 'Almost done — check your inbox and confirm your email.' : "You're on the list — we'll be in touch."}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '460px', margin: '0 auto' }}>
      {/* Honeypot — hidden from users, filled only by bots */}
      <input
        type="text"
        name="website"
        autoComplete="off"
        tabIndex={-1}
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
      />
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        style={{
          flex: 1, minWidth: '200px',
          background: 'var(--surface)', border: '1px solid var(--border2)',
          borderRadius: '4px', padding: '13px 16px',
          color: 'var(--text)', fontSize: '14px',
          fontFamily: "'Poppins', sans-serif", outline: 'none',
        }}
        onFocus={e  => e.target.style.borderColor = 'rgba(232,21,58,0.5)'}
        onBlur={e   => e.target.style.borderColor = 'var(--border2)'}
      />
      <button type="submit" className="btn-primary" disabled={status === 'loading'}
        style={{ padding: '13px 28px', fontSize: '12px' }}>
        {status === 'loading' ? 'Adding...' : 'Get Updates'}
      </button>
      {status === 'error' && (
        <p role="alert" style={{ width: '100%', fontSize: '12px', color: 'rgba(232,21,58,0.85)', margin: '4px 0 0' }}>
          {errMsg || 'Something went wrong. Please try again.'}
        </p>
      )}
    </form>
  );
}


const pickImg = (fn) => (catalog.find(fn) || catalog[0]).image;
const UNDER = catalog.filter(p => showsPrice(p) && p.price <= 1000);

const OCCASIONS = [
  ['casual', 'Everyday casual', p => p.occasion?.includes?.('casual') || p.tags.includes('casual')],
  ['datenight', 'Date night', p => p.tags.includes('datenight') || p.tags.includes('classic')],
  ['work', 'Work & smart', p => p.tags.includes('work') || p.tags.includes('minimal')],
  ['festival', 'Festival & bold', p => p.tags.includes('festival') || p.tags.includes('bold')],
];

const TRUST = SELLS_OWN ? [
  [<Truck key="t" />, 'Free shipping', `On items we ship over ${inr(STORE.freeShippingOver)}`],
  [<Return key="r" />, `${STORE.returnDays}-day returns`, 'On items we ship'],
  [<Shield key="s" />, 'Secure payments', 'UPI, cards, netbanking via Razorpay'],
  [<Rupee key="u" />, 'Prices in ₹', 'Made for shoppers in India'],
] : [
  [<Shield key="s" />, 'Buy where you already shop', 'Checkout, delivery and returns are handled by Amazon or Myntra'],
  [<Rupee key="u" />, 'Free to use', 'We may earn a commission from the store, at no extra cost to you'],
];

export default function Home() {
  const t = useT();
  const cfg = useCheckoutConfig();
  const homeLooks = activeLooks().slice(0, 3);
  const featured = catalog.slice(0, 10);
  const onSale = catalog.filter(p => saleFor(p));
  const sale = onSale.length ? saleFor(onSale[0]) : null;
  const under = [...UNDER].sort((a, b) => a.price - b.price).slice(0, 10);
  const own = catalog.filter(p => p.fulfilment === 'own');
  const cats = Object.entries(CATEGORY_LABELS).map(([k, label]) => [k, label, (catalog.find(p => p.category === k) || {}).image]);

  return (
    <main id="main">
      <Film under={UNDER.length > 0} />

      <section className="container" style={{ marginTop: 28 }} aria-label="Shop by category">
        <div className="rail hide-scroll" style={{ gap: 18, justifyContent: 'flex-start' }}>
          {cats.map(([k, label, img]) => (
            <Link key={k} to={`/shop?cat=${k}`} style={{ textAlign: 'center', width: 86 }}>
              <span style={{ display: 'block', width: 76, height: 92, margin: '0 auto 8px', overflow: 'hidden', background: 'var(--bg3)' }} className="tile">
                {img && <Img src={img} sizes="(max-width: 600px) 50vw, 280px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="fx-marquee" aria-hidden="true">
        <div>{[0, 1].map(k => <span key={k}>Your body ✦ your vibe ✦ your outfit ✦ street essentials ✦ made for India ✦&nbsp;</span>)}</div>
      </div>

      <RecentlyViewed />
      {sale && <Rail title="⚡ Flash sale" hint={<Countdown endsAt={sale.endsAt} prefix="Ends in " />} to="/collection/flash-sale" items={onSale} />}
      <Rail title={t('Featured')} hint="Hand-picked from the catalogue" to="/shop" items={featured} />
      {own.length > 0 && <Rail title="Ships from us" hint={`Delivered in ${STORE.deliveryEstimate}`} to="/shop?platform=Shonowear" items={own} />}
      <Rail title="Under ₹1,000" to="/shop?max=1000" items={under} />

      <section className="container" style={{ marginTop: 44 }} aria-label="Collections">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 className="section-title">{t('Collections')}</h2>
          <Link to="/collections" style={{ fontSize: 13, fontWeight: 600, color: 'var(--red-text)' }}>{t('View all')}</Link>
        </div>
        <div className="rail hide-scroll">
          {collections.map(c => ({ c, items: catalog.filter(c.match) })).filter(x => x.items.length).map(({ c, items }) => (
            <Link key={c.slug} to={`/collection/${c.slug}`} className="tile" style={{ width: 200, position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden', background: 'var(--bg3)', color: '#fff', display: 'block' }}>
              <Img src={items[0].image} sizes="(max-width: 600px) 50vw, 280px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.75), rgba(0,0,0,.05) 60%)' }} />
              <span style={{ position: 'absolute', left: 14, bottom: 12, right: 12, font: '400 30px/1 var(--font-display)', textTransform: 'uppercase' }}>{c.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {homeLooks.length > 0 && (
        <Reveal as="section" className="container" style={{ marginTop: 44 }} aria-label="Shop the look">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <h2 className="section-title">Shop the look</h2>
            <Link to="/looks" style={{ fontSize: 13 }}>{t('View all')}</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
            {homeLooks.map(l => <LookCard key={l.slug} look={l} />)}
          </div>
        </Reveal>
      )}

      <Reveal as="section" className="container" style={{ marginTop: 44 }} aria-label="Shop by occasion">
        <h2 className="section-title" style={{ marginBottom: 14 }}>{t('Shop by occasion')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
          {OCCASIONS.map(([k, label, fn]) => (
            <Link key={k} to={`/shop?occasion=${k}`} className="tile" style={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden', background: 'var(--bg3)', color: '#fff', display: 'block' }}>
              <Img src={pickImg(fn)} sizes="(max-width: 600px) 50vw, 280px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.72), rgba(0,0,0,.05) 60%)' }} />
              <span style={{ position: 'absolute', left: 16, bottom: 14, font: '400 32px/1 var(--font-display)', textTransform: 'uppercase' }}>{label}<br /><span style={{ fontSize: 12, fontWeight: 500, opacity: .85 }}>{t('Shop now →')}</span></span>
            </Link>
          ))}
        </div>
      </Reveal>

      <section className="container" style={{ marginTop: 44 }} aria-label="AI stylist">
        <div style={{ background: '#c00e2e', color: '#fff', outline: '2px dashed rgba(255,255,255,.7)', outlineOffset: -12, padding: 'clamp(24px, 5vw, 48px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 560 }}>
            <div style={{ fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', fontWeight: 600, marginBottom: 10 }}>{t('✦ Not sure what to wear?')}</div>
            <h2 style={{ fontSize: 'clamp(44px, 7vw, 92px)', lineHeight: .9, marginBottom: 12 }}>{t('Let the stylist build it for you')}</h2>
            <p style={{ opacity: .85, lineHeight: 1.7, fontSize: 14 }}>Four complete outfits matched to your build, skin tone, occasion and budget. Photos never leave your device. Or just chat with Shono, the assistant in the corner.</p>
          </div>
          <Link to="/upload" className="btn-primary" style={{ background: '#fff', color: '#14141f', borderColor: '#fff' }}>{t('Get my outfits — free')}</Link>
        </div>
      </section>

      <section className="container" style={{ marginTop: 44 }} aria-label="Why shop with us">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
          {TRUST.map(([icon, t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '16px 18px', border: '2px dashed var(--stitch)' }}>
              <span style={{ color: 'var(--red-text)' }}>{icon}</span>
              <span style={{ fontSize: 13, lineHeight: 1.4 }}><strong style={{ display: 'block', fontSize: 14 }}>{t}</strong><span style={{ color: 'var(--muted)' }}>{d}</span></span>
            </div>
          ))}
        </div>
      </section>

      {cfg?.signupsEnabled && <section className="container" style={{ marginTop: 44 }} aria-label="Email updates">
        <div style={{ border: '1px solid var(--border)', borderRadius: 2, padding: 'clamp(22px, 4vw, 40px)', background: 'var(--bg2)', textAlign: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: 6 }}>New drops, straight to your inbox</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 18 }}>No spam. Unsubscribe any time.</p>
          <div style={{ maxWidth: 480, margin: '0 auto' }}><EmailCapture /></div>
        </div>
      </section>}
      <div style={{ marginTop: 56, marginBottom: 40 }}><InstagramStrip /></div>
    </main>
  );
}
