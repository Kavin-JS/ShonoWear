/*
  SHONOWEAR home film (Three.js, loaded only when needed). The words and links are ordinary HTML over the canvas.
  With "reduce motion", data saver, no WebGL or a failed download, the same words show as a plain poster.
  The finale shows the first top, bottom and pair of shoes in the catalogue coming together.
*/
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Chevron } from './Icons.jsx';
import Img from './Img.jsx';
import { catalog } from '../data/catalog.js';
import './film.css';

export function canRunFilm() {
  try {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (navigator.connection?.saveData) return false;
    // software-rendered WebGL would run the film as a slideshow that stalls the page: show the poster instead
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info'); // the flag above lets SwiftShader through
    const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software/i.test(gpu);
  } catch { return false; }
}

const STOPS = [0, 0.24, 0.47, 0.69, 0.9];

export default function Film({ under }) {
  const [live, setLive] = useState(canRunFilm);
  const root = useRef(null), stage = useRef(null);
  const navigate = useNavigate();
  const items = useMemo(() => {
    const look = ['top', 'bottom', 'footwear'].map((c) => catalog.find((p) => p.category === c)).filter(Boolean);
    return [...look, ...catalog.filter((p) => !look.includes(p))].slice(0, 30).map((p) => ({ image: p.image, href: `/product/${p.id}` }));
  }, []);
  const chapters = [
    { kicker: 'Streetwear', title: 'Street essentials.', text: 'Oversized fits, cargos and sneakers that go together.', cta: 'Shop streetwear', to: '/shop?style=streetwear' },
    under
      ? { kicker: 'Budget picks', title: 'Looks under ₹1,000.', text: "Tees, caps and more that don't cost the earth.", cta: 'Shop under ₹1,000', to: '/shop?max=1000' }
      : { kicker: 'The catalogue', title: 'Every piece, one wall.', text: 'Tap any tag to open it.', cta: 'Shop everything', to: '/shop' },
    { kicker: 'Collections', title: 'Take it for a spin.', text: 'Edits for the weekend, the office and the festival.', cta: 'See collections', to: '/collections' },
    { kicker: 'AI Stylist · free', title: 'Head to toe, sorted.', text: 'Four complete looks matched to your build, skin tone and budget.', cta: 'Get my outfits', to: '/upload' },
  ];

  useEffect(() => {
    if (!live) return undefined;
    let stop, dead = false;
    const el = root.current;
    const panels = [...el.querySelectorAll('.film-panel')], bar = el.querySelector('.film-bar i');
    const head = () => { el.style.setProperty('--head', `${document.querySelector('header')?.offsetHeight || 0}px`); };
    head();
    const ro = new ResizeObserver(head);
    const header = document.querySelector('header');
    if (header) ro.observe(header);
    const getProgress = () => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -(r.top - (parseFloat(el.style.getPropertyValue('--head')) || 0)) / Math.max(1, r.height - el.firstChild.offsetHeight)));
    };
    const onFrame = (p) => {
      panels.forEach((node, i) => {
        const last = i === panels.length - 1;
        const d = last && p > STOPS[i] ? 0 : Math.abs(p - STOPS[i]);
        const v = Math.min(1, Math.max(0, (0.12 - d) / 0.05));
        node.style.setProperty('--in', v.toFixed(3));
        node.toggleAttribute('data-off', v <= 0.01); // still focusable, just not clickable
      });
      bar.style.transform = `scaleX(${p})`;
    };
    import('../film/scene.js')
      .then(({ createFilm }) => {
        if (dead) return;
        stop = createFilm(stage.current, { items, getProgress, onFrame, onOpen: navigate, onLost: () => setLive(false) });
        stage.current.dataset.ready = '1';
      })
      .catch(() => { if (!dead) setLive(false); });
    return () => { dead = true; stop?.(); ro.disconnect(); };
  }, [live, items, navigate]);

  const skip = () => window.scrollTo({ top: root.current.offsetTop + root.current.offsetHeight - 60, behavior: 'smooth' });

  // tabbing into a chapter that is not on screen scrolls the film to it
  const show = (i) => (e) => {
    if (!live || !e.currentTarget.hasAttribute('data-off')) return;
    const el = root.current;
    const y = el.getBoundingClientRect().top + window.scrollY - (parseFloat(el.style.getPropertyValue('--head')) || 0);
    window.scrollTo({ top: y + STOPS[i] * (el.offsetHeight - el.firstChild.offsetHeight), behavior: 'smooth' });
  };

  const hero = (
    <div className="film-panel film-hero" onFocus={show(0)}>
      <div className="film-kicker">AI Stylist · free</div>
      <h1><span>Your body.</span> <span>Your vibe.</span> <span className="hit">Your outfit.</span></h1>
      <p>Tell us your build, skin tone and budget. Get complete head-to-toe looks from real products.</p>
      <div className="film-actions">
        <Link to="/upload" className="btn-primary">Get my outfits <Chevron /></Link>
        {live && <button type="button" className="btn film-ghost" onClick={skip}>Skip to the shop ↓</button>}
      </div>
    </div>
  );

  if (!live) {
    return (
      <section className="film film-static" aria-label="Featured">
        <div data-hero3d />
        {hero}
        <div className="film-stack" aria-hidden="true">{items.slice(0, 3).map((it) => <Img key={it.href} src={it.image} sizes="30vw" priority />)}</div>
      </section>
    );
  }

  return (
    <section className="film film-live" ref={root} aria-label="Featured">
      <div className="film-pin">
        <div className="film-stage" ref={stage} data-hero3d aria-hidden="true" />
        <div className="film-shade" aria-hidden="true" />
        {hero}
        {chapters.map((c, i) => (
          <div className="film-panel" key={c.to} data-off="" style={{ '--in': 0 }} onFocus={show(i + 1)}>
            <div className="film-kicker">{String(i + 1).padStart(2, '0')} · {c.kicker}</div>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            <div className="film-actions"><Link to={c.to} className="btn-primary">{c.cta} <Chevron /></Link></div>
          </div>
        ))}
        <div className="film-bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
