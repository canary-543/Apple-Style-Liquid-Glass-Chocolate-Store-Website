import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type BlurTextProps = {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h2' | 'h3' | 'p' | 'span';
  gentle?: boolean;
};

/**
 * Adapted from ReactBits BlurText — warm focus-in entrance for section headings.
 */
export function BlurText({
  text,
  className = '',
  delay = 0,
  as: Tag = 'h2',
  gentle = false,
}: BlurTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced =
      gentle || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const words = el.querySelectorAll<HTMLSpanElement>('[data-blur-word]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.4, filter: 'blur(3px)', y: 8 },
        {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 0.38,
          delay,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'filter,transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, gentle]);

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {text.split(' ').map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          data-blur-word
          className="inline-block mr-[0.26em] last:mr-0 will-change-transform"
          aria-hidden="true"
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
