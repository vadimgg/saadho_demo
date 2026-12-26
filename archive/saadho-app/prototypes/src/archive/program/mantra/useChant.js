import { useCallback, useEffect, useState } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';

// Where the eye rests as the chant scrolls by, as a share of the screen from its top: a stage
// is chanted once its top has risen past it, which is when its syllable stands a little below
// the middle and the one before has all but left
const EYE_LINE = 0.3;

// How far into the chant the sun sets: the stages from here on are night, and the stages
// before it day. The field's colour is the CSS's (mantra-chant.css); this is only the hour
const SUNSET = 0.5;

/**
 * The hour of a stage in a chant of `count` stages: how far the day has gone when it is
 * chanted. `at` is its index; -1, before the chant, is the dawn. Returns whether it is night
 * and how deep into its half of the day it is (0 at dawn or at sunset, 1 at noon's end or
 * at midnight), which the CSS turns into the field's colour.
 */
function hourOf(at, count) {
  const t = count > 0 ? (at + 1) / count : 0;
  const night = t >= SUNSET;
  const depth = night ? (t - SUNSET) / (1 - SUNSET) : t / SUNSET;
  return { night, depth: Math.round(depth * 1000) / 1000 };
}

/**
 * The chant's progress (MantraChant), as the reader scrolls through its stages.
 *
 * chantRef:  the chant from its first stage to its end, the dawn after it included
 * stagesRef: a ref holding the stages' elements, in order (Om's last)
 * count:     how many stages there are
 * Returns
 *   at:      the stage being chanted (-1 before the first), the one whose top has last risen
 *            past the eye line; it stays on the last once the chant has gone by
 *   reached: the furthest stage chanted so far: what is written stays written
 *   shown:   whether the chant is under way and still fills the foot of the screen, where its
 *            mantra assembles (MantraChantHud)
 *   night, depth: the hour of the stage being chanted (hourOf)
 *
 * Nothing is measured while scrolling: one IntersectionObserver follows the stages across the
 * eye line (useFocusCount), another the chant across a line at the screen's foot.
 */
export function useChant(chantRef, stagesRef, count) {
  const line = useCallback(() => window.innerHeight * EYE_LINE, []);
  const at = useFocusCount(stagesRef, line) - 1;
  const [reached, setReached] = useState(-1);
  // Derived from the stage chanted, kept as the reader goes back up
  if (at > reached) setReached(at);

  const [atFoot, setAtFoot] = useState(false);
  useEffect(() => {
    const el = chantRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    // A line along the screen's foot, a share of its height so it follows any resize
    const io = new IntersectionObserver(([e]) => setAtFoot(e.isIntersecting), { rootMargin: '-99% 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [chantRef]);

  return { at, reached, shown: at >= 0 && atFoot, ...hourOf(at, count) };
}
