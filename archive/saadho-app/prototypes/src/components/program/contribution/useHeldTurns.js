import { useCallback, useLayoutEffect, useState } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';

/**
 * The hold of ContributionHeld: whether its stage can be held on the screen while the things
 * to know take their turns on it, and whose turn it is.
 *
 * It is held only when there are turns to take (two or more) and the stage, with the tallest
 * of them on it, fits the room the screen gives it (the ruler: an element as tall as that room,
 * from its CSS); otherwise everything stands in the page, one under another. Measured, never
 * computed: the stage's content less its notes, plus the tallest note, which comes to the same
 * whether the notes are stacked or held in one place (they keep their width), so the answer
 * never flips back and forth (the strokes under them stand in both, seen only when held, for
 * the same reason). Measured again whenever either changes size (the fonts arriving,
 * the window, the phone's bottom bar coming with the layout).
 *
 * Held, the turns are marks down the page under the stage, a step of scrolling each: a turn
 * begins as its mark comes up past half a step below the stage's top (useFocusCount), so each
 * is held for a step, the first and last also while the stage comes and goes.
 *
 * stageRef: the stage (its CSS `top` is where it is held). contentRef: what it holds.
 * notesRef: the box the notes stand in. rulerRef: the ruler. stepsRef: the marks.
 * count: how many notes. Returns { held, at }: at is the note whose turn it is.
 */
export function useHeldTurns({ stageRef, contentRef, notesRef, rulerRef, stepsRef, count }) {
  const [fits, setFits] = useState(false);
  useLayoutEffect(() => {
    const parts = [stageRef.current, contentRef.current, notesRef.current, rulerRef.current];
    if (count < 2 || parts.some((p) => !p)) {
      setFits(false);
      return;
    }
    const [, content, notes, ruler] = parts;
    const measure = () => {
      const tallest = Math.max(...[...notes.children].map((n) => n.offsetHeight));
      setFits(content.offsetHeight - notes.offsetHeight + tallest <= ruler.offsetHeight);
    };
    measure();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(measure);
    [content, ruler, ...notes.children].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [stageRef, contentRef, notesRef, rulerRef, count]);

  const held = fits && count > 1;
  // Half a step below where the stage is held; nothing crosses it while the stage is not held
  const line = useCallback(() => {
    const stage = stageRef.current;
    const step = stepsRef.current.find(Boolean);
    if (!held || !stage || !step) return -1;
    return (parseFloat(getComputedStyle(stage).top) || 0) + step.offsetHeight / 2;
  }, [held, stageRef, stepsRef]);
  const crossed = useFocusCount(stepsRef, line);
  return { held, at: Math.min(count - 1, Math.max(0, crossed - 1)) };
}
