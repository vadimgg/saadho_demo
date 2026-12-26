import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/**
 * When a press changes how much room a head needs, what stands in it and under it (`data-glide`) goes
 * softly to its new place rather than jump there.
 * head: a ref to the head's element;  view: what it shows, as one word
 * Returns note(), to be called with the press, before anything changes.
 * Reduced motion: it takes its place at once.
 */
export function useGlide(head, view) {
  const was = useRef(null);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = null;
    if (!before || prefersReducedMotion()) return;
    const pace = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
    // All are measured before any is moved
    const moves = before.filter(([el]) => el.isConnected).map(([el, top]) => [el, top - el.getBoundingClientRect().top]);
    for (const [el, by] of moves) if (Math.abs(by) > 1) el.animate({ translate: [`0 ${by}px`, '0 0'] }, pace);
  }, [view]);
  return () => {
    was.current = [...head.current.parentElement.querySelectorAll('[data-glide]')].map((el) => [el, el.getBoundingClientRect().top]);
    // A press that changes nothing leaves nothing behind
    setTimeout(() => {
      was.current = null;
    });
  };
}
