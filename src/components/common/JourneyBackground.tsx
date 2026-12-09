import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const JourneyBackground: React.FC = () => {
  const skyRef = useRef<HTMLDivElement>(null);
  const duskRef = useRef<HTMLDivElement>(null);
  const spaceRef = useRef<HTMLDivElement>(null);
  const starsCanvasRef = useRef<HTMLCanvasElement>(null);
  const meteorRef = useRef<HTMLDivElement>(null);

  // Draw stars onto a single canvas (zero DOM overhead)
  useEffect(() => {
    const canvas = starsCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    // Star color temperature palette
    const colors = ['#ffffff', '#fff7e8', '#ffe5b4', '#dce8ff'];

    for (let i = 0; i < 220; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const isBright = Math.random() < 0.06;
      const isMed = !isBright && Math.random() < 0.2;
      const r = isBright ? 1.3 : isMed ? 0.8 : 0.5;
      const alpha = isBright ? 0.9 : 0.15 + Math.random() * 0.5;
      const color = colors[Math.floor(Math.random() * colors.length)];

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.fill();

      // Bright stars get a subtle glow
      if (isBright) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.08;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    const handleResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      canvas.width = nw * dpr;
      canvas.height = nh * dpr;
      canvas.style.width = `${nw}px`;
      canvas.style.height = `${nh}px`;
      // Redraw on resize could be added but stars are fixed-position, acceptable as-is
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // GSAP scroll-driven layer transitions — only 3 tweens total
  useEffect(() => {
    const sky = skyRef.current;
    const dusk = duskRef.current;
    const space = spaceRef.current;
    const stars = starsCanvasRef.current;
    const meteors = meteorRef.current;

    if (!sky || !dusk || !space || !stars || !meteors) return;

    const ctx = gsap.context(() => {
      // Single shared timeline scrubbed by scroll = much cheaper than separate ScrollTriggers
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
        },
      });

      // 0% → 40% : Sky visible, then fades
      tl.to(sky, { opacity: 0, duration: 40 }, 0);

      // 15% → 40% : Dusk fades in
      tl.fromTo(dusk, { opacity: 0 }, { opacity: 1, duration: 25 }, 15);
      // 50% → 70% : Dusk fades out
      tl.to(dusk, { opacity: 0, duration: 20 }, 50);

      // 40% → 65% : Space + stars fade in
      tl.fromTo(space, { opacity: 0 }, { opacity: 1, duration: 25 }, 40);
      tl.fromTo([stars, meteors], { opacity: 0 }, { opacity: 1, duration: 25 }, 42);
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none select-none" style={{ zIndex: -10, transform: 'translateZ(0)' }}>
      {/* LAYER 1 — Daytime Earth Blue Sky (with Animated Flying Butterflies) */}
      <div
        ref={skyRef}
        className="absolute inset-0 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #6a9ec5 0%, #8bb5d3 25%, #b5d1e3 50%, #d9e6ec 75%, #f0ece4 100%)',
          willChange: 'opacity',
        }}
      >
        {/* BUTTERFLY GRADIENTS DEFINITIONS */}
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <linearGradient id="butterflyGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFAAA6" />
              <stop offset="60%" stopColor="#FF8B94" />
              <stop offset="100%" stopColor="#FFD3B6" />
            </linearGradient>

            <linearGradient id="butterflyGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A8DADC" />
              <stop offset="50%" stopColor="#81B29A" />
              <stop offset="100%" stopColor="#F2CC8F" />
            </linearGradient>

            <linearGradient id="butterflyGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9D423" />
              <stop offset="50%" stopColor="#FF4E50" />
              <stop offset="100%" stopColor="#F6BD60" />
            </linearGradient>

            <linearGradient id="butterflyGrad4" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E8C9C5" />
              <stop offset="60%" stopColor="#C98F91" />
              <stop offset="100%" stopColor="#FFFDF8" />
            </linearGradient>
          </defs>
        </svg>

        {/* BUTTERFLY 1 (Rose Pink Flight Across Sky) */}
        <div className="absolute top-0 left-0 pointer-events-none butterfly-fly-1">
          <svg viewBox="0 0 50 40" className="w-8 h-7 drop-shadow-sm overflow-visible">
            <path
              d="M 25 20 C 18 10, 5 6, 4 18 C 3 27, 15 32, 25 22 Z"
              fill="url(#butterflyGrad1)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-left"
            />
            <path
              d="M 25 20 C 32 10, 45 6, 46 18 C 47 27, 35 32, 25 22 Z"
              fill="url(#butterflyGrad1)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-right"
            />
            <ellipse cx="25" cy="20" rx="1.8" ry="7" fill="#362925" />
            <path d="M 24 13 Q 21 8 18 9" stroke="#362925" strokeWidth="0.8" fill="none" />
            <path d="M 26 13 Q 29 8 32 9" stroke="#362925" strokeWidth="0.8" fill="none" />
          </svg>
        </div>

        {/* BUTTERFLY 2 (Pastel Turquoise / Sage Flight) */}
        <div className="absolute top-0 left-0 pointer-events-none butterfly-fly-2">
          <svg viewBox="0 0 50 40" className="w-9 h-8 drop-shadow-sm overflow-visible">
            <path
              d="M 25 20 C 18 10, 5 6, 4 18 C 3 27, 15 32, 25 22 Z"
              fill="url(#butterflyGrad2)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-left"
            />
            <path
              d="M 25 20 C 32 10, 45 6, 46 18 C 47 27, 35 32, 25 22 Z"
              fill="url(#butterflyGrad2)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-right"
            />
            <ellipse cx="25" cy="20" rx="1.8" ry="7" fill="#362925" />
            <path d="M 24 13 Q 21 8 18 9" stroke="#362925" strokeWidth="0.8" fill="none" />
            <path d="M 26 13 Q 29 8 32 9" stroke="#362925" strokeWidth="0.8" fill="none" />
          </svg>
        </div>

        {/* BUTTERFLY 3 (Golden Amber Flight) */}
        <div className="absolute top-0 left-0 pointer-events-none butterfly-fly-3">
          <svg viewBox="0 0 50 40" className="w-7 h-6 drop-shadow-sm overflow-visible">
            <path
              d="M 25 20 C 18 10, 5 6, 4 18 C 3 27, 15 32, 25 22 Z"
              fill="url(#butterflyGrad3)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-left"
            />
            <path
              d="M 25 20 C 32 10, 45 6, 46 18 C 47 27, 35 32, 25 22 Z"
              fill="url(#butterflyGrad3)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-right"
            />
            <ellipse cx="25" cy="20" rx="1.8" ry="7" fill="#362925" />
            <path d="M 24 13 Q 21 8 18 9" stroke="#362925" strokeWidth="0.8" fill="none" />
            <path d="M 26 13 Q 29 8 32 9" stroke="#362925" strokeWidth="0.8" fill="none" />
          </svg>
        </div>

        {/* BUTTERFLY 4 (Soft Lavender Blush Flight) */}
        <div className="absolute top-0 left-0 pointer-events-none butterfly-fly-4">
          <svg viewBox="0 0 50 40" className="w-8 h-7 drop-shadow-sm overflow-visible">
            <path
              d="M 25 20 C 18 10, 5 6, 4 18 C 3 27, 15 32, 25 22 Z"
              fill="url(#butterflyGrad4)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-left"
            />
            <path
              d="M 25 20 C 32 10, 45 6, 46 18 C 47 27, 35 32, 25 22 Z"
              fill="url(#butterflyGrad4)"
              stroke="#362925"
              strokeWidth="0.8"
              className="butterfly-wing-right"
            />
            <ellipse cx="25" cy="20" rx="1.8" ry="7" fill="#362925" />
            <path d="M 24 13 Q 21 8 18 9" stroke="#362925" strokeWidth="0.8" fill="none" />
            <path d="M 26 13 Q 29 8 32 9" stroke="#362925" strokeWidth="0.8" fill="none" />
          </svg>
        </div>
      </div>

      {/* LAYER 2 — Dusk / Sunset Golden Hour (with Animated Flying Birds) */}
      <div
        ref={duskRef}
        className="absolute inset-0 opacity-0 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #1a1b30 0%, #33264a 28%, #5e3550 52%, #9e5050 72%, #d4815e 90%, #f0c27e 100%)',
          willChange: 'opacity',
        }}
      >
        {/* FLOCK OF BIRDS FLYING ACROSS SUNSET HORIZON */}
        {/* Bird 1: Lead Bird */}
        <div className="absolute top-0 left-0 pointer-events-none bird-flock-1">
          <svg viewBox="0 0 40 24" className="w-8 h-5 overflow-visible">
            <path
              d="M 2 12 Q 10 2 20 12 Q 30 2 38 12 Q 28 8 20 16 Q 12 8 2 12 Z"
              fill="#261424"
              opacity="0.88"
              className="bird-wings"
            />
          </svg>
        </div>

        {/* Bird 2: Companion Bird */}
        <div className="absolute top-0 left-0 pointer-events-none bird-flock-2">
          <svg viewBox="0 0 40 24" className="w-6 h-4 overflow-visible">
            <path
              d="M 2 12 Q 10 2 20 12 Q 30 2 38 12 Q 28 8 20 16 Q 12 8 2 12 Z"
              fill="#261424"
              opacity="0.82"
              className="bird-wings-fast"
            />
          </svg>
        </div>

        {/* Bird 3: Wing Leader */}
        <div className="absolute top-0 left-0 pointer-events-none bird-flock-3">
          <svg viewBox="0 0 40 24" className="w-9 h-5.5 overflow-visible">
            <path
              d="M 2 12 Q 10 2 20 12 Q 30 2 38 12 Q 28 8 20 16 Q 12 8 2 12 Z"
              fill="#261424"
              opacity="0.9"
              className="bird-wings"
            />
          </svg>
        </div>

        {/* Bird 4: Trail Bird */}
        <div className="absolute top-0 left-0 pointer-events-none bird-flock-4">
          <svg viewBox="0 0 40 24" className="w-5 h-3.5 overflow-visible">
            <path
              d="M 2 12 Q 10 2 20 12 Q 30 2 38 12 Q 28 8 20 16 Q 12 8 2 12 Z"
              fill="#261424"
              opacity="0.75"
              className="bird-wings-fast"
            />
          </svg>
        </div>

        {/* Bird 5: Rear Companion Bird */}
        <div className="absolute top-0 left-0 pointer-events-none bird-flock-5">
          <svg viewBox="0 0 40 24" className="w-6 h-4 overflow-visible">
            <path
              d="M 2 12 Q 10 2 20 12 Q 30 2 38 12 Q 28 8 20 16 Q 12 8 2 12 Z"
              fill="#261424"
              opacity="0.8"
              className="bird-wings"
            />
          </svg>
        </div>
      </div>

      {/* LAYER 3 — Deep Space */}
      <div
        ref={spaceRef}
        className="absolute inset-0 opacity-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, #10122a 0%, #080a18 55%, #030408 100%)',
          willChange: 'opacity',
        }}
      />

      {/* LAYER 4 — Stars (single canvas, zero DOM cost) */}
      <canvas
        ref={starsCanvasRef}
        className="absolute inset-0 opacity-0"
        style={{ willChange: 'opacity' }}
      />

      {/* LAYER 5 — Shooting Stars (only 3, CSS-only animation, no JS) */}
      <div
        ref={meteorRef}
        className="absolute inset-0 opacity-0 overflow-hidden"
        style={{ willChange: 'opacity' }}
      >
        <div className="meteor" style={{ top: '14%', right: '8%', animationDelay: '0s' }} />
        <div className="meteor" style={{ top: '32%', right: '22%', animationDelay: '4.5s' }} />
        <div className="meteor" style={{ top: '22%', right: '45%', animationDelay: '9s' }} />
      </div>
    </div>
  );
};
