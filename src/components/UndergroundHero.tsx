'use client';

// COLDVICE — THE UNDERGROUND hero.
// Faceless model in the tunnel wearing Drop 1 outfits, customer outfit
// picker with auto-rotate, plus a lightweight canvas 3D-feel layer
// (receding chrome arches, light strips, drifting dust, chrome globe)
// that reacts to scroll. Respects prefers-reduced-motion.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// NOW WEARING: Milan's locked model (exact face, spiky hair, goatee —
// never changed, no balaclava) wearing each outfit, 16 Dec 2026.
const OUTFITS = [
  { id: 'wing', label: 'WING JACKET', name: 'Wing Hooded Jacket', img: '/sixslide/wing-04', contain: false },
  { id: 'skeleton', label: 'SKELETON DENIM', name: 'Skeleton Denim Jacket', img: '/sixslide/skeleton-jacket-04', contain: false },
  { id: 'spider', label: 'SPIDER', name: 'Spider Tee', img: '/sixslide/spider-tee-04', contain: false },
  { id: 'wave', label: 'WAVE JACKET', name: 'Wave Denim Jacket', img: '/sixslide/wave-04', contain: false },
  { id: 'silent-void', label: 'SILENT VOID', name: 'Silent Void Tee', img: '/sixslide/silent-04', contain: false },
];

export default function UndergroundHero({ prelaunch }: { prelaunch: boolean }) {
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-rotate outfits until the customer picks one.
  useEffect(() => {
    if (chosen) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % OUTFITS.length), 4200);
    return () => clearInterval(t);
  }, [chosen]);

  // Canvas tunnel layer: chrome arches receding to a vanishing point,
  // silver light strips, drifting dust, rotating chrome globe ring.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dust = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.0006 + 0.0002,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const scroll = Math.min(window.scrollY / Math.max(h, 1), 1);
      const cx = w * 0.72;
      const cy = h * 0.46;
      const t = reduced ? 0 : time * 0.00012;

      // Receding arches (camera pushes forward with time + scroll).
      for (let i = 0; i < 9; i++) {
        const p = ((i / 9 + t + scroll * 0.35) % 1);
        const scale = 0.08 + p * p * 1.5;
        const aw = w * 0.62 * scale;
        const ah = h * 1.05 * scale;
        const alpha = Math.sin(p * Math.PI) * 0.5;
        ctx.strokeStyle = `rgba(199,204,212,${alpha.toFixed(3)})`;
        ctx.lineWidth = 1 + p * 2;
        ctx.beginPath();
        ctx.moveTo(cx - aw / 2, cy + ah / 2);
        ctx.lineTo(cx - aw / 2, cy - ah * 0.18);
        ctx.quadraticCurveTo(cx, cy - ah * 0.72, cx + aw / 2, cy - ah * 0.18);
        ctx.lineTo(cx + aw / 2, cy + ah / 2);
        ctx.stroke();
      }
      // Light strips converging to vanishing point.
      ctx.lineWidth = 1;
      for (const [fx, fy] of [[0.05, 0.08], [0.95, 0.08], [0.05, 0.92], [0.95, 0.92]] as const) {
        const grad = ctx.createLinearGradient(w * fx, h * fy, cx, cy);
        grad.addColorStop(0, 'rgba(199,204,212,0)');
        grad.addColorStop(1, 'rgba(199,204,212,0.35)');
        ctx.strokeStyle = grad;
        ctx.beginPath(); ctx.moveTo(w * fx, h * fy); ctx.lineTo(cx, cy); ctx.stroke();
      }
      // Rotating chrome globe ring.
      const gr = Math.min(w, h) * 0.16;
      ctx.strokeStyle = 'rgba(220,225,232,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy - h * 0.24, gr, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const phase = t * 6 + (i * Math.PI) / 3;
        ctx.strokeStyle = 'rgba(160,167,176,0.4)';
        ctx.beginPath();
        ctx.ellipse(cx, cy - h * 0.24, Math.abs(Math.cos(phase)) * gr, gr, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Dust.
      ctx.fillStyle = 'rgba(220,225,232,0.5)';
      for (const d of dust) {
        if (!reduced) { d.y -= d.s; if (d.y < 0) d.y = 1; }
        ctx.beginPath(); ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  const outfit = OUTFITS[active];

  return (
    <div className="ug-hero">
      <div className="ug-hero-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/underground/hero-tunnel" alt="" fetchPriority="high" />
        <canvas ref={canvasRef} className="ug-canvas" />
        <div className="ug-fog" />
      </div>

      <div className="ug-hero-inner">
        <div className="ug-hero-copy">
          <div className="kicker rise rise-1">COLDVICE — EST. 2026 · UNITED KINGDOM</div>
          <div className="ug-logo-reveal rise rise-1" aria-hidden="true">COLDVICE</div>
          <h1 className="rise rise-2">THE<br />UNDERGROUND.</h1>
          <p className="lede rise rise-3">BUILT DIFFERENT. MADE TO STAND APART.</p>
          <div className="cta-row rise rise-4">
            <Link className="btn" href="#collection">EXPLORE COLLECTION</Link>
            <Link className="btn ghost" href="#after-hours">AFTER HOURS</Link>
          </div>
          <p className="ug-status mono rise rise-4">
            {prelaunch ? 'DROP 1 — DROPPING SOON · CHECKOUT PAUSED' : 'DROP 1 — LIVE NOW'}
          </p>
        </div>

        <div className="ug-model rise rise-3">
          {OUTFITS.map((o, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={o.id}
              src={o.img}
              alt={`COLDVICE model wearing the ${o.name}`}
              className={`${i === active ? 'on' : ''}${o.contain ? ' contain' : ''}`}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
          <div className="ug-now mono">
            NOW WEARING — <b>{outfit.name.toUpperCase()}</b>
            <span>DROP 1 · DROPPING SOON</span>
          </div>
        </div>
      </div>

      <div className="ug-picker" role="group" aria-label="Choose your outfit">
        <span className="ug-picker-label mono">CHOOSE YOUR OUTFIT</span>
        <div className="ug-picker-btns">
          {OUTFITS.map((o, i) => (
            <button
              key={o.id}
              type="button"
              className={`${i === active ? 'on' : ''}${o.contain ? ' contain' : ''}`}
              aria-pressed={i === active}
              onClick={() => { setActive(i); setChosen(true); }}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
