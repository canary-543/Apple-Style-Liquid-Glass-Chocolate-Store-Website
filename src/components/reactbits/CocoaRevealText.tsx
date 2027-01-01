import { useEffect, useState } from 'react';

export type CocoaRevealTextProps = {
  text: string;
  className?: string;
  gentle?: boolean;
};

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Adapted from ReactBits DecryptedText — quick playful foil-stamp letter settle
 * whenever a batch code or tasting note changes.
 */
export function CocoaRevealText({
  text,
  className = '',
  gentle = false,
}: CocoaRevealTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const prefersReduced =
      gentle || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = Math.min(12, Math.max(6, text.length));
    const timer = window.setInterval(() => {
      frame += 1;
      const revealedCount = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '-' || idx < revealedCount) return ch;
          return GLYPHS[(idx + frame * 3) % GLYPHS.length];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(timer);
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, [text, gentle]);

  return <span className={className}>{display}</span>;
}
