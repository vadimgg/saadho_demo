import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useArrival, useFocusCount } from '../../../lib/hooks.js';

// How much of the lantern must show before it is lit (useArrival's amount)
const LIGHT_AT = 0.2;
// Faster than anyone reads a moment: the next one reached sooner than this after the last (a
// fling, a scroll to a section further down) changes quickly rather than with the slow fade
const READ_AT_LEAST_MS = 700;

/**
 * Where the reading is in a list of moments, for a lantern that shows the moment being read
 * (FlowLantern).
 *
 * The moment being read is the first whose top has not yet come up past the reading line,
 * so it always stands below the line, in the open, and never under what the line marks (a
 * lantern over the words on a phone). The line is the moments' own scroll-margin-top (CSS):
 * where a moment comes to rest to be read, measured, not computed, and again as the window
 * changes size. Once the last moment is reached it stays the one read.
 *
 * itemsRef:  a ref holding the moments' elements, in order (as they are when it starts).
 * lanternRef: the lantern, lit once as it comes into view (useArrival).
 * total:     how many moments there are.
 * Returns { at, lit, pace }:
 *   at    the moment being read (0 until the first has gone by)
 *   lit   whether the lantern has been lit
 *   pace  how the latest change should look:
 *         'slow'  down to the next moment at reading pace, or the lantern lit in sight
 *         'quick' back up, or on faster than reading (past several moments at once, or the
 *                 next one too soon)
 *         'still' the lantern lit unseen (passed, or reached in a leap): shown at once
 */
export function useLanternReading(itemsRef, lanternRef, total) {
  const line = useCallback(() => {
    const first = itemsRef.current.find(Boolean);
    return first ? parseFloat(getComputedStyle(first).scrollMarginTop) || 0 : 0;
  }, [itemsRef]);
  const passed = useFocusCount(itemsRef, line);
  const light = useArrival(lanternRef, LIGHT_AT);
  const at = Math.min(passed, total - 1);
  const lit = light.arrived;

  const [state, setState] = useState({ at, lit, pace: 'still' });
  const changed = useRef(0);
  useEffect(() => {
    changed.current = performance.now();
  }, []);
  // Before paint, so the new state and its pace arrive together and a leap never shows a frame
  // of the old moment fading
  useLayoutEffect(() => {
    if (at === state.at && lit === state.lit) return;
    const now = performance.now();
    const step = at - state.at;
    let pace;
    if (lit !== state.lit) pace = light.still ? 'still' : 'slow';
    else if (step === 1 && now - changed.current >= READ_AT_LEAST_MS) pace = 'slow';
    else pace = 'quick';
    changed.current = now;
    setState({ at, lit, pace });
  }, [at, lit, light.still, state]);
  return state;
}
