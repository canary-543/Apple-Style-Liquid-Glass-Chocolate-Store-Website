import { useEffect, useRef } from 'react';

export type ScrollVelocityProps = {
  items: string[];
  speed?: number;
  className?: string;
  gentle?: boolean;
};

/**
 * Adapted from ReactBits ScrollVelocity — smooth horizontal glass ribbon
 * whose drift responds fluidly to vertical scroll momentum (transform3d only).
 */
export function ScrollVelocity({
  items,
  speed = 0.42,
  className = '',
  gentle = false,
}: ScrollVelocityProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const prefersReduced =
      gentle || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let offset = 0;
    let lastScroll = window.scrollY;
    let boost = 0;
    let rafId = 0;
    let halfWidth = track.scrollWidth / 2;

    const ro = new ResizeObserver(() => {
      halfWidth = track.scrollWidth / 2;
    });
    ro.observe(track);

    const onScroll = () => {
      const next = window.scrollY;
      boost = Math.max(-2.6, Math.min(2.6, (next - lastScroll) * 0.09));
      lastScroll = next;
    };

    const tick = () => {
      offset -= speed + boost;
      boost *= 0.92;
      if (halfWidth > 0) {
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset > 0) offset -= halfWidth;
      }
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [speed, gentle]);

  const doubled = [...items, ...items, ...items, ...items];

  return (
    <div
      className={`relative w-full overflow-hidden border-y border-[#1d1d1f]/[0.07] bg-white/75 py-4 backdrop-blur-md ${className}`}
      aria-label="Chocolate tasting notes ribbon"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-10 whitespace-nowrap will-change-transform"
      >
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-10 text-[13.5px] font-medium tracking-[0.01em] text-[#424245]"
          >
            <span>{item}</span>
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-[#9c7838]/65"
            />
          </span>
        ))}
      </div>
    </div>
  );
}
