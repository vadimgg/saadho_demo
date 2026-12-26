import { useCallback, useState } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';

// Where a step counts as reached: low on the screen, as it comes up to be read
const REACH_LINE = 0.85;

/**
 * How far a list of steps has been walked: how many have come up past a line low on the
 * screen (useFocusCount), never fewer than before, since a path once walked stays drawn. Steps
 * reached together (all four in a row on a laptop, or a fast scroll) are walked one after
 * another: `from` is how many had been reached before them, so step i waits
 * (i - from) paces (the parent's CSS: max(0, var(--i) - var(--from))).
 *
 * itemsRef: a ref holding the steps' elements, in order.
 * Returns { reached, from }.
 */
export function useWalk(itemsRef) {
  const line = useCallback(() => window.innerHeight * REACH_LINE, []);
  const count = useFocusCount(itemsRef, line);
  const [walk, setWalk] = useState({ reached: 0, from: 0 });
  // Worked out while rendering, so a newly reached step's delay is in place when it is drawn
  if (count > walk.reached) setWalk({ reached: count, from: walk.reached });
  return walk;
}
