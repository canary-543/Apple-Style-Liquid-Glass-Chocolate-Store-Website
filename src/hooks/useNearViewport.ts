import { useEffect, useState, type RefObject } from 'react';

/**
 * Sticky viewport proximity hook so heavy 3D WebGL viewports initialize
 * lazily when scrolled near (preventing multiple WebGL contexts from stalling
 * initial page load). Once activated, stays active for smooth scroll scrubbing.
 */
export function useNearViewport(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '320px'
): boolean {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (entered) return;
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, entered]);

  return entered;
}
