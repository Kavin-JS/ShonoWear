/*
  Site-wide effects: trailing cursor, magnetic buttons, 3D tilt on cards, scroll reveals, progress bar and a wipe between pages.
  Mouse effects need a fine pointer; everything here is off with "reduce motion". Nothing is hidden unless this code has run.
*/
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './fx.css';

const media = (q) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;
const HOT = 'a, button, select, label, summary, [role="button"], input[type="checkbox"], input[type="radio"]';
const NATIVE = 'iframe, input, textarea';
const MAGNET = '.btn, .btn-primary, .btn-ghost, .chip';
const SURFACE = '.card, .tile';
const REVEAL = '.section-title, .tile, .stitched';

function pointer(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let raf = 0, x = -100, y = -100, rx = -100, ry = -100, r = 14, hot = false, parts = [], magnet = null, card = null;
  const fit = () => {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = window.innerWidth * d; canvas.height = window.innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const loop = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
    const goal = hot ? 28 : 13; r += (goal - r) * 0.2;
    parts = parts.filter((p) => (p.life -= 0.035) > 0);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy;
      ctx.strokeStyle = `rgba(232,21,58,${p.life})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); ctx.stroke(); // loose stitches
    }
    ctx.strokeStyle = '#e8153a'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(rx, ry, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (hot) { ctx.fillStyle = 'rgba(232,21,58,.14)'; ctx.fill(); }
    ctx.fillStyle = '#e8153a'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
    raf = parts.length || Math.abs(x - rx) + Math.abs(y - ry) + Math.abs(goal - r) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
  const drop = () => { if (magnet) magnet.style.translate = ''; magnet = null; };
  const flat = () => { card?.style.removeProperty('--rx'); card?.style.removeProperty('--ry'); card = null; };
  const move = (e) => {
    if (e.pointerType === 'touch') return;
    if (e.target.closest?.(NATIVE)) { leave(); return; } // typing and embedded pages keep the real cursor
    if (x < 0) { rx = e.clientX; ry = e.clientY; }
    x = e.clientX; y = e.clientY;
    document.documentElement.classList.add('fx-cursor');
    hot = !!e.target.closest?.(HOT) || e.target.style?.cursor === 'pointer';
    if (parts.length < 60) parts.push({ x, y, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 1 });
    const m = e.target.closest?.(MAGNET) ?? null;
    if (m !== magnet) drop();
    if (m && !m.disabled) {
      magnet = m;
      const [ox, oy] = [0, 1].map((i) => parseFloat(m.style.translate.split(' ')[i]) || 0);
      const b = m.getBoundingClientRect();
      m.style.translate = `${(x - (b.left - ox + b.width / 2)) * 0.25}px ${(y - (b.top - oy + b.height / 2)) * 0.35}px`;
    }
    const s = e.target.closest?.(SURFACE) ?? null;
    if (s !== card) flat();
    if (s) {
      card = s;
      const b = s.getBoundingClientRect(), px = (x - b.left) / b.width, py = (y - b.top) / b.height;
      s.style.setProperty('--mx', `${px * 100}%`); s.style.setProperty('--my', `${py * 100}%`);
      const max = Math.min(12, 3000 / Math.max(b.width, b.height)); // big tiles tilt less
      s.style.setProperty('--rx', `${(0.5 - py) * max}deg`); s.style.setProperty('--ry', `${(px - 0.5) * max}deg`);
    }
    wake();
  };
  const leave = () => { drop(); flat(); parts = []; x = y = -100; document.documentElement.classList.remove('fx-cursor'); wake(); };
  const over = (e) => { if (e.target.closest?.(NATIVE)) leave(); }; // pointermove does not fire inside a frame
  fit();
  window.addEventListener('pointerover', over);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('resize', fit);
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(raf); leave(); cancelAnimationFrame(raf);
    window.removeEventListener('pointerover', over);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('resize', fit);
    document.documentElement.removeEventListener('pointerleave', leave);
  };
}

function scrolling(bar) {
  let raf = 0;
  const update = () => {
    raf = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${range > 0 ? Math.min(1, window.scrollY / range) : 0})`;
    for (const el of document.querySelectorAll('[data-rv="0"]')) {
      const b = el.getBoundingClientRect();
      if (b.top < window.innerHeight * 0.94 || window.scrollY >= range - 4) el.dataset.rv = '1';
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  const mark = () => {
    for (const el of document.querySelectorAll(REVEAL)) {
      if (el.dataset.rv || el.getBoundingClientRect().top < window.innerHeight) continue; // on screen already: leave it
      el.style.setProperty('--d', `${Math.min([...el.parentElement.children].indexOf(el), 5) * 80}ms`);
      el.dataset.rv = '0';
    }
    queue();
  };
  mark();
  const mo = new MutationObserver(mark);
  mo.observe(document.body, { childList: true, subtree: true });
  const timer = setInterval(update, 600);
  window.addEventListener('scroll', queue, { passive: true });
  return () => {
    cancelAnimationFrame(raf); clearInterval(timer); mo.disconnect();
    window.removeEventListener('scroll', queue);
    document.querySelectorAll('[data-rv="0"]').forEach((el) => { el.dataset.rv = '1'; });
  };
}

export default function Fx() {
  const canvas = useRef(null), bar = useRef(null);
  const { pathname } = useLocation();
  const first = useRef(pathname);
  const [still] = useState(() => media('(prefers-reduced-motion: reduce)'));
  if (pathname !== first.current) first.current = null;

  useEffect(() => {
    if (still) return undefined;
    const stopScroll = scrolling(bar.current);
    const stopPointer = media('(hover: hover) and (pointer: fine)') ? pointer(canvas.current) : undefined;
    return () => { stopScroll(); stopPointer?.(); };
  }, [still]);

  if (still) return null;
  return (
    <div aria-hidden="true">
      <div ref={bar} className="fx-progress" />
      <canvas ref={canvas} className="fx-layer" />
      {!first.current && <div key={pathname} className="fx-wipe" />}
    </div>
  );
}
