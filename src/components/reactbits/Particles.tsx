import { useEffect, useRef } from 'react';

export type ParticlesProps = {
  count?: number;
  className?: string;
  gentle?: boolean;
  tone?: 'warm' | 'dark';
};

type Flake = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  kind: 'foil' | 'cocoa' | 'crumb';
  alpha: number;
};

/**
 * Adapted from ReactBits Particles — organic golden foil flecks and cocoa dust
 * floating softly across chocolate scenes with subtle pointer parallax.
 */
export function Particles({
  count = 26,
  className = '',
  gentle = false,
  tone = 'warm',
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      gentle || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;
    let flakes: Flake[] = [];

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : 500;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      flakes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 2 + Math.random() * 4.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.18 - Math.random() * 0.28,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.015,
        kind: i % 3 === 0 ? 'foil' : i % 3 === 1 ? 'cocoa' : 'crumb',
        alpha: 0.22 + Math.random() * 0.36,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        if (!prefersReduced) {
          f.x += f.vx + pointerX * 0.14;
          f.y += f.vy + pointerY * 0.06;
          f.rot += f.vrot;
          if (f.y < -16) {
            f.y = height + 12;
            f.x = Math.random() * width;
          }
          if (f.x < -16) f.x = width + 12;
          if (f.x > width + 16) f.x = -12;
        }

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha;

        if (f.kind === 'foil') {
          ctx.fillStyle = tone === 'dark' ? '#f3c969' : '#d79634';
          ctx.fillRect(-f.r, -f.r * 0.55, f.r * 2, f.r * 1.1);
        } else if (f.kind === 'cocoa') {
          ctx.fillStyle = tone === 'dark' ? '#e5b87c' : '#5e321e';
          ctx.beginPath();
          ctx.ellipse(0, 0, f.r * 1.1, f.r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = tone === 'dark' ? '#f8e6c1' : '#b8762c';
          ctx.beginPath();
          ctx.arc(0, 0, f.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 1.2;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 1.2;
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [count, gentle, tone]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
