import { useEffect } from 'react';

/**
 * Walks a choice on through `count` places, one every `every` ms, while the element in `ref`
 * is on screen (more than `amount` of it). It does nothing when `stopped` (someone chose for
 * themselves) or `off` (reduced motion), and starts again from where it was when the element
 * comes back into view.
 */
export function useAutoCycle(ref, count, onStep, { stopped, off, every = 3800, amount = 0.4 }) {
  useEffect(() => {
    const el = ref.current;
    if (!el || stopped || off || count < 2 || !('IntersectionObserver' in window)) return;
    let timer = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !timer) timer = setInterval(onStep, every);
        else if (!e.isIntersecting && timer) {
          clearInterval(timer);
          timer = null;
        }
      },
      { threshold: amount },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, [ref, count, onStep, stopped, off, every, amount]);
}
