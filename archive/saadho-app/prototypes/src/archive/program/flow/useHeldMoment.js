import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';

// The line a held scene's place is read at: the foot of the screen, where its steps come up
// from under the held stage
const footOfScreen = () => window.innerHeight - 1;

// How fast the reader may come through the moments before it counts as a leap rather than
// reading: four screens a second, as the page's arrivals count one (lib/hooks.js)
const LEAP_SCREENS_PER_S = 4;

/**
 * Which moment a held scene (FlowHeld) has on its stage, and how the reader came to it.
 * Each moment is one step of the track, a stretch of scroll after the stage (its CSS gives it
 * its length): while the stage is held, the steps come up under it, and a moment is on the
 * stage from the time its step's top comes up past the foot of the screen until the next
 * one's does; the first is on it before that, as the stage comes up.
 *
 * stepsRef: a ref holding the steps' elements, one per moment, in order.
 * count:    how many moments there are.
 * Returns { current, going }, `going` saying how the stage came to its current moment:
 *   'down'  read on to the next one: the light changes softly
 *   'back'  gone back up: it switches quietly and quickly, so nothing slow replays
 *   'leap'  come in a jump or a fling (more than one at once, or faster than reading), or the
 *           page opened there: shown at once (data-arrived="still")
 *   null    not yet moved
 * Nothing is measured while scrolling (useFocusCount): a step's height is read only when the
 * moment changes, to tell reading from a fling.
 */
export function useHeldMoment(stepsRef, count) {
  const line = useCallback(footOfScreen, []);
  const passed = useFocusCount(stepsRef, line);
  const at = Math.min(count - 1, Math.max(0, passed - 1));
  const [shown, setShown] = useState({ current: at, going: null });
  // When the moment last changed: from the start, so the first report (a page opened part
  // way through the scene) comes as a leap
  const changed = useRef(0);
  useEffect(() => {
    changed.current = performance.now();
  }, []);
  // Before paint, so a moment come to in a leap never shows a frame of its crossfade
  useLayoutEffect(() => {
    if (at === shown.current) return;
    const now = performance.now();
    const steps = Math.abs(at - shown.current);
    const step = stepsRef.current[0]?.offsetHeight ?? 0;
    const fast = steps * step > ((now - changed.current) / 1000) * window.innerHeight * LEAP_SCREENS_PER_S;
    changed.current = now;
    const going = steps > 1 || fast ? 'leap' : at > shown.current ? 'down' : 'back';
    setShown({ current: at, going });
  }, [at, shown, stepsRef]);
  return shown;
}
