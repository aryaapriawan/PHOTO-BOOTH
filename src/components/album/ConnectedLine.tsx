import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ConnectedLineProps {
  timelineRef: React.RefObject<HTMLDivElement>;
  memoriesCount?: number;
}

export const ConnectedLine: React.FC<ConnectedLineProps> = ({ timelineRef, memoriesCount }) => {
  const pathRef = useRef<SVGPathElement>(null);
  const [pathData, setPathData] = useState('');
  const [dims, setDims] = useState({ w: 0, h: 0 });

  const recalc = useCallback(() => {
    const el = timelineRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const anchors = el.querySelectorAll<HTMLElement>('[data-memory-anchor]');
    if (anchors.length < 2) return;

    const pts: { x: number; y: number }[] = [];
    anchors.forEach((a) => {
      const r = a.getBoundingClientRect();
      pts.push({
        x: r.left + r.width / 2 - rect.left,
        y: r.top + r.height / 2 - rect.top,
      });
    });

    // Build smooth cubic bezier curve through points
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      d += ` C ${p0.x + dx * 0.1} ${p0.y + dy * 0.5}, ${p1.x - dx * 0.1} ${p1.y - dy * 0.5}, ${p1.x} ${p1.y}`;
    }

    setPathData(d);
    setDims({ w: rect.width, h: rect.height });
  }, [timelineRef]);

  useEffect(() => {
    const t = setTimeout(recalc, 300);
    window.addEventListener('resize', recalc);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', recalc);
    };
  }, [recalc, memoriesCount]);

  // Animate stroke with single ScrollTrigger
  useEffect(() => {
    const path = pathRef.current;
    const el = timelineRef.current;
    if (!path || !el || !pathData) return;

    const len = path.getTotalLength();
    if (len <= 0) return;

    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 70%',
          end: 'bottom 80%',
          scrub: 1.5,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [pathData, timelineRef]);

  if (!pathData) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden" style={{ transform: 'translateZ(0)' }}>
      <svg width={dims.w} height={dims.h} className="w-full h-full">
        {/* Soft glow behind */}
        <path
          d={pathData}
          fill="none"
          stroke="#D7B8A8"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.2"
        />
        {/* Main line */}
        <path
          ref={pathRef}
          d={pathData}
          fill="none"
          stroke="#D7B8A8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.6"
          style={{ willChange: 'stroke-dashoffset' }}
        />
      </svg>
    </div>
  );
};
