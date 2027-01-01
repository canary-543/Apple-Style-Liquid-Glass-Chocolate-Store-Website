import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type SplitTextProps = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  gentle?: boolean;
};

/**
 * Adapted from ReactBits SplitText — splits words cleanly for staggered
 * entrance without breaking screen-reader accessibility or line wrapping.
 */
export function SplitText({
  text,
  className = '',
  delay = 0.05,
  stagger = 0.055,
  as: Tag = 'h1',
  gentle = false,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced =
      gentle || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const words = el.querySelectorAll<HTMLSpanElement>('[data-split-word]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { y: '28%', opacity: 0.01 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.42,
          delay,
          stagger: Math.min(stagger, 0.035),
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger, gentle]);

  const words = text.split(' ');

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] mr-[0.26em] last:mr-0"
          aria-hidden="true"
        >
          <span data-split-word className="inline-block will-change-transform">
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
