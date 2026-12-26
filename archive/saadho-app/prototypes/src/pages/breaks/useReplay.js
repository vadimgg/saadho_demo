import { useCallback, useRef, useState } from 'react';
import { useInView } from '../../lib/hooks.js';

/**
 * Prototype: a break that is drawn as it scrolls in, and can be drawn again. `drawn` is what
 * Ornament paints by; `replay` puts the brush back to the start and draws once more.
 * Returns { ref, drawn, replay }.
 */
export function useReplay() {
  const ref = useRef(null);
  const seen = useInView(ref, 0.6);
  const [undone, setUndone] = useState(false);
  const replay = useCallback(() => {
    setUndone(true);
    // Two frames: the page paints it undrawn before the brush starts again
    requestAnimationFrame(() => requestAnimationFrame(() => setUndone(false)));
  }, []);
  return { ref, drawn: seen && !undone, replay };
}
