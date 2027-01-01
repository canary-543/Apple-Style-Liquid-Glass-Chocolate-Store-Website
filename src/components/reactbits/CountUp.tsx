import { useEffect, useRef, useState } from 'react';

export type CountUpProps = {
  to: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
  gentle?: boolean;
};

/**
 * Adapted from ReactBits CountUp — tabular rolling metric reveal for origin stats.
 */
export function CountUp({
  to,
  suffix = '',
  prefix = '',
  duration = 950,
  className = '',
  gentle = false,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(gentle ? to : 0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (gentle) {
      setValue(to);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(to * eased));
            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px 120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration, gentle]);

  return (
    <span ref={ref} className={`font-mono-nums ${className}`}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}
