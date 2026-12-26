import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/** How long an hour on the way is lit before the next begins, in ms: well before it has wholly come, so the
    light turns and doesn't change from picture to picture. */
const PACE = 360;
/** And how long before the first: a pointer only passing over turns nothing. */
const REST = 120;

/**
 * The hour that is on, on its way to the one asked for: from morning to night it passes through the
 * afternoon and the dusk, and back the same way.
 * Reduced motion: straight to it.
 */
export function useDay(asked) {
  const [hour, setHour] = useState(asked);
  const turning = useRef(false);
  useEffect(() => {
    if (hour === asked) {
      turning.current = false;
      return;
    }
    const next = prefersReducedMotion() ? asked : hour + Math.sign(asked - hour);
    const wait = setTimeout(
      () => {
        turning.current = true;
        setHour(next);
      },
      turning.current ? PACE : REST,
    );
    return () => clearTimeout(wait);
  }, [hour, asked]);
  return hour;
}
