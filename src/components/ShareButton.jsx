import { showToast } from '../lib/toast.js';

/** The phone's own share sheet (WhatsApp, Instagram...), or a copied link on desktop. */
export default function ShareButton({ title, label = 'Share', style }) {
  async function share() {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); showToast('Link copied'); } catch { showToast('Copy the address bar link to share'); }
  }
  return <button type="button" className="btn-ghost" onClick={share} style={style}>{label}</button>;
}
