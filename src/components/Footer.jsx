import { Link, useLocation } from 'react-router-dom';
import { STORE, SELLS_OWN, OWNER_NAME } from '../data/storeConfig.js';
import { AMAZON_STATEMENT } from '../lib/affiliate.js';
import Logo from './Logo.jsx';
import InstallButton from './InstallButton.jsx';
import { CATEGORY_LABELS } from '../lib/shopFilters.js';

const h = { fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12, color: 'var(--text)' };
const a = { display: 'block', color: 'var(--muted)', fontSize: 13, padding: '4px 0' };

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return (
    <footer className="site-footer" style={{ marginTop: 40 }}>
      <div className="container" style={{ paddingTop: 40, paddingBottom: 28, display: 'grid', gap: 28, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <div style={{ gridColumn: 'span 2', minWidth: 200 }}>
          <Logo height={28} />
          <p style={{ color: 'var(--muted)', fontSize: 13, maxWidth: 300, marginTop: 8 }}>{SELLS_OWN ? 'Outfits matched to you. Shop what we ship, or buy from Amazon and Myntra through our links.' : 'Outfits matched to you. Buy each piece from Amazon or Myntra through our links.'}</p>
          <InstallButton />
        </div>
        <nav aria-label="Shop"><div style={h}>Shop</div>
          {Object.entries(CATEGORY_LABELS).map(([k, l]) => <Link key={k} style={a} to={`/shop?cat=${k}`}>{l}</Link>)}
        </nav>
        <nav aria-label="Help"><div style={h}>Help</div>
          {SELLS_OWN && <Link style={a} to="/account">My account</Link>}
          <Link style={a} to="/faq">Help and FAQ</Link>
          <Link style={a} to="/about">About us</Link>
          <Link style={a} to="/blog">Journal</Link>
          <Link style={a} to="/care">Care guide</Link>
          {SELLS_OWN && <><Link style={a} to="/track">Track order</Link>
          <Link style={a} to="/policies/shipping">Shipping</Link>
          <Link style={a} to="/policies/returns">Returns & refunds</Link></>}
          <Link style={a} to="/contact">Contact us</Link>
        </nav>
        <nav aria-label="Company"><div style={h}>More</div>
          <Link style={a} to="/collections">Collections</Link>
          <Link style={a} to="/looks">Shop the look</Link>
          <Link style={a} to="/build">Build your look</Link>
          {SELLS_OWN && <Link style={a} to="/gift-cards">Gift cards</Link>}
          <Link style={a} to="/upload">AI Stylist</Link>
          <Link style={a} to="/saved">Saved outfits</Link>
          <Link style={a} to="/privacy">Privacy</Link>
          <Link style={a} to="/terms">Terms</Link>
        </nav>
      </div>
      <div style={{ borderTop: '1px solid var(--border)' }}>
        <div className="container" style={{ paddingTop: 14, paddingBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}>
          <span>© {new Date().getFullYear()} {OWNER_NAME}</span>
          <span>Amazon and Myntra links are affiliate links. {AMAZON_STATEMENT}</span>
        </div>
      </div>
      <div className="wordmark" aria-hidden="true">SHONOWEAR</div>
    </footer>
  );
}
