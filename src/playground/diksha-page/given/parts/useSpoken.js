import { useLayoutEffect, useRef, useState } from 'react';
import { useArrivals } from '#lib/hooks.js';

/**
 * Sentences that are spoken one after another (DkSpoken): each grows light as one reaches it, but never before the one over it has begun, however fast one scrolls.
 *
 * items: a ref holding the sentences' elements, in order
 * pace:  the least time between two beginnings;  first: how long the first one waits for what comes before it (ms)
 * Returns { spoken, mark }. spoken(i): what DkSpoken takes for sentence i, `{ isLit, wait }`; mark(i): what to write as its element's data-arrived (useArrivals)
 */
export function useSpoken(items, { pace = 1000, first = 0 } = {}) {
  const { reached, still, mark } = useArrivals(items);
  const [waits, setWaits] = useState([]);
  const began = useRef(null);
  // Before paint, with what has just been reached
  useLayoutEffect(() => {
    if (reached <= waits.length) return;
    const now = performance.now();
    const next = waits.slice();
    for (let i = waits.length; i < reached; i++) {
      const at = still[i] ? now : Math.max(now, began.current === null ? now + first : began.current + pace);
      began.current = at;
      next[i] = Math.round(at - now);
    }
    setWaits(next);
  }, [reached, still, waits, pace, first]);
  return { spoken: (i) => ({ isLit: i < waits.length, wait: waits[i] }), mark };
}
