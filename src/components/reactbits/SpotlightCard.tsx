import type { MouseEvent, PointerEvent, ReactNode } from 'react';
import { useCallback, useRef, useState } from 'react';
import { BorderBeam } from '../ui/LuxuryEffects';

type Wave = {
  id: number;
  x: number;
  y: number;
};

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  featuredBeam?: boolean;
};

/**
 * Lightweight interactive card with pointer spotlight, subtle 3D follow-through tilt,
 * and expanding liquid-foil Distortion Waves on pointer down (pure CSS/DOM, zero extra WebGL).
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(231, 170, 68, 0.16)',
  featuredBeam = false,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const waveIdRef = useRef(0);
  const [spot, setSpot] = useState({ x: 50, y: 50, opacity: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [waves, setWaves] = useState<Wave[]>([]);

  const handleMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, opacity: 1 });
    setTilt({
      rx: (0.5 - ny) * 2.8,
      ry: (nx - 0.5) * 3.2,
    });
  }, []);

  const handleLeave = useCallback(() => {
    setSpot((prev) => ({ ...prev, opacity: 0 }));
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handlePointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const id = ++waveIdRef.current;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setWaves((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setWaves((prev) => prev.filter((w) => w.id !== id));
    }, 820);
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onPointerDown={handlePointerDown}
      className={`relative overflow-hidden transition-transform duration-300 ${className}`}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transitionTimingFunction: 'var(--ease-lux)',
      }}
    >
      {featuredBeam ? <BorderBeam /> : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-[1]"
        style={{
          opacity: spot.opacity,
          background: `radial-gradient(360px circle at ${spot.x}px ${spot.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />
      {waves.map((wave) => (
        <span
          key={wave.id}
          aria-hidden="true"
          className="distortion-wave-ring z-[2]"
          style={{ left: `${wave.x}px`, top: `${wave.y}px` }}
        />
      ))}
      <div className="relative z-[3] h-full flex flex-col">{children}</div>
    </div>
  );
}
