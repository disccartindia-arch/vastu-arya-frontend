// components/ui/LuxuryBackground.tsx — Subtle Vedic astrology & celestial backdrop
'use client';
import { useEffect, useRef } from 'react';
import { useUIStore } from '../../store/uiStore';

const ZODIAC_RING_TICKS = Array.from({ length: 12 }, (_, i) => i * 30);
const DEGREE_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

export default function LuxuryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useUIStore((s) => s.theme);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastFrame = 0;
    const FRAME_INTERVAL = 1000 / 24; // Smooth ambient twinkle with minimal CPU

    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    // Pre-render one reusable warm gold glow sprite
    const spriteSize = 28;
    const sprite = document.createElement('canvas');
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const half = spriteSize / 2;
      const g = sctx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, 'rgba(201,155,46,0.9)');
      g.addColorStop(0.4, 'rgba(229,193,104,0.35)');
      g.addColorStop(1, 'rgba(201,155,46,0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, spriteSize, spriteSize);
    }

    const isMobile = W < 768;
    const STAR_COUNT = isMobile ? 16 : 30;
    const ORB_COUNT = isMobile ? 6 : 12;

    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.6,
      alpha: Math.random() * 0.45 + 0.15,
      va: (Math.random() - 0.5) * 0.01,
      vy: -Math.random() * 0.08 - 0.02,
      gold: Math.random() > 0.35,
    }));

    const orbs = Array.from({ length: ORB_COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.2 + 1.1,
      alpha: Math.random() * 0.35 + 0.1,
      va: (Math.random() - 0.5) * 0.008,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -Math.random() * 0.22 - 0.04,
    }));

    const draw = (now: number) => {
      animId = requestAnimationFrame(draw);
      if (document.hidden || now - lastFrame < FRAME_INTERVAL) return;
      lastFrame = now;

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.vy;
        s.alpha += s.va;
        if (s.y < -4) s.y = H + 4;
        if (s.alpha <= 0.1) s.va = Math.abs(s.va);
        else if (s.alpha >= 0.58) s.va = -Math.abs(s.va);

        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.gold ? '#C99B2E' : '#C4511D';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        o.x += o.vx;
        o.y += o.vy;
        o.alpha += o.va;
        if (o.x < -10) o.x = W + 10;
        else if (o.x > W + 10) o.x = -10;
        if (o.y < -10) o.y = H + 10;
        if (o.alpha <= 0.08) o.va = Math.abs(o.va);
        else if (o.alpha >= 0.5) o.va = -Math.abs(o.va);

        ctx.globalAlpha = o.alpha;
        const d = o.r * 7;
        ctx.drawImage(sprite, o.x - d / 2, o.y - d / 2, d, d);
      }

      ctx.globalAlpha = 1;
    };

    animId = requestAnimationFrame(draw);

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = W;
        canvas.height = H;
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{
        zIndex: 0,
        background: isDark
          ? 'radial-gradient(ellipse 65% 50% at 14% 16%, rgba(226,185,86,0.13), transparent 70%), radial-gradient(ellipse 60% 55% at 88% 72%, rgba(212,98,43,0.11), transparent 72%), radial-gradient(ellipse 75% 55% at 50% 48%, rgba(226,185,86,0.06), transparent 75%), #140E0A'
          : 'radial-gradient(ellipse 65% 50% at 15% 18%, rgba(201,155,46,0.085), transparent 70%), radial-gradient(ellipse 60% 55% at 88% 72%, rgba(196,81,29,0.065), transparent 72%), radial-gradient(ellipse 80% 60% at 50% 45%, rgba(229,193,104,0.05), transparent 75%), #FAF6EF',
        transition: 'background 0.3s ease',
      }}
    >
      {/* Left-margin rotating Vedic zodiac astrolabe ring */}
      <svg
        viewBox="0 0 400 400"
        className="hidden sm:block absolute -left-36 top-16 w-[460px] h-[460px] lg:w-[560px] lg:h-[560px] animate-astro-spin-slow"
        style={{ opacity: isDark ? 0.24 : 0.13, transition: 'opacity 0.3s ease' }}
      >
        <g fill="none" stroke={isDark ? '#E2B956' : '#B88A1E'} strokeWidth="1.2">
          <circle cx="200" cy="200" r="186" />
          <circle cx="200" cy="200" r="168" strokeDasharray="3 5" />
          <circle cx="200" cy="200" r="142" />
          <circle cx="200" cy="200" r="96" strokeOpacity="0.7" />
          <circle cx="200" cy="200" r="56" strokeDasharray="2 4" strokeOpacity="0.7" />
          {ZODIAC_RING_TICKS.map((deg) => (
            <line
              key={deg}
              x1="200"
              y1="14"
              x2="200"
              y2="58"
              transform={`rotate(${deg} 200 200)`}
              strokeOpacity="0.65"
            />
          ))}
          {DEGREE_TICKS.map((deg) => (
            <line
              key={deg}
              x1="200"
              y1="18"
              x2="200"
              y2={deg % 30 === 0 ? '30' : '24'}
              transform={`rotate(${deg} 200 200)`}
              strokeOpacity="0.5"
            />
          ))}
          {/* Sacred 8-point Vedic star */}
          <rect x="132" y="132" width="136" height="136" transform="rotate(0 200 200)" strokeOpacity="0.45" />
          <rect x="132" y="132" width="136" height="136" transform="rotate(45 200 200)" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Right-margin celestial constellation & moon orbit */}
      <svg
        viewBox="0 0 420 420"
        className="hidden sm:block absolute -right-32 bottom-8 w-[440px] h-[440px] lg:w-[540px] lg:h-[540px] animate-astro-spin-reverse"
        style={{ opacity: isDark ? 0.25 : 0.14, transition: 'opacity 0.3s ease' }}
      >
        <g fill="none" stroke="#C4511D" strokeWidth="1.1">
          <circle cx="210" cy="210" r="192" stroke="#B88A1E" />
          <circle cx="210" cy="210" r="160" strokeDasharray="6 6" strokeOpacity="0.65" />
          <circle cx="210" cy="210" r="118" stroke="#B88A1E" strokeOpacity="0.65" />
          <ellipse cx="210" cy="210" rx="190" ry="74" transform="rotate(-28 210 210)" strokeOpacity="0.55" />
          <ellipse cx="210" cy="210" rx="190" ry="74" transform="rotate(32 210 210)" stroke="#B88A1E" strokeOpacity="0.45" />
          {/* Constellation connecting paths */}
          <polyline points="82,140 132,110 184,132 226,96 286,120 330,86" stroke="#B88A1E" strokeWidth="0.9" strokeOpacity="0.7" />
          <polyline points="98,284 156,312 216,288 264,322 326,294" stroke="#B88A1E" strokeWidth="0.9" strokeOpacity="0.7" />
        </g>
        <g fill="#C99B2E">
          {[[82,140,3],[132,110,2.2],[184,132,3.4],[226,96,2.4],[286,120,3],[330,86,2],[98,284,2.4],[156,312,3],[216,288,2.2],[264,322,3.2],[326,294,2.5]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </svg>

      {/* Subtle delicate constellation arc in top-right whitespace */}
      <svg
        viewBox="0 0 320 180"
        className="absolute right-6 top-20 w-56 sm:w-72 h-auto"
        style={{ opacity: isDark ? 0.38 : 0.2, transition: 'opacity 0.3s ease' }}
      >
        <path d="M24 118 L78 82 L134 98 L186 48 L244 68 L296 28" fill="none" stroke="#C99B2E" strokeWidth="0.9" strokeDasharray="3 4" />
        {[[24,118,2.5],[78,82,3],[134,98,2.2],[186,48,3.2],[244,68,2],[296,28,2.8]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#C99B2E" />
        ))}
        <path d="M186 38 L188 45.5 L196 48 L188 50.5 L186 58 L184 50.5 L176 48 L184 45.5 Z" fill="#C4511D" fillOpacity="0.6" />
      </svg>

      {/* Twinkling stardust canvas */}
      <canvas
        ref={canvasRef}
        id="luxury-canvas"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />
    </div>
  );
}
