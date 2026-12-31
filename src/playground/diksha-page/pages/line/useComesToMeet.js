import { useLayoutEffect, useRef, useState } from 'react';
import { useReadTo, useReducedMotion } from '#lib/hooks.js';
import { ms, token } from '#lib/motion.js';

// How far up the screen the place where the line ends has come, when it begins to come there
const BEGINS_AT = 0.62;
// Its time, in settles (--dur-settle)
const SLOW = 3;

/**
 * The line that comes to meet one: once its upper end is well on the screen it rises from the screen's foot up to there, by itself. What lies below the
 * screen is there from the first moment. Passed in a leap, or under reduced motion, it is simply there.
 *
 * whole: what holds it;  line: the picture;  light: goes with its upper end;  marks: the steps' marks (the line's foot is the last one)
 * Returns { isDrawn, isHere }: it has begun to come, and it has come.
 */
export function useComesToMeet({ whole, line, light, marks }) {
  const isReduced = useReducedMotion();
  const ends = useRef([]);
  useLayoutEffect(() => {
    ends.current = [light.current];
  }, [light]);
  const isDrawn = useReadTo(ends, BEGINS_AT) || isReduced;
  const [isHere, setHere] = useState(false);

  // Its foot is at the last mark, wherever that comes to stand
  useLayoutEffect(() => {
    const measure = () => {
      const box = marks.current.at(-1).getBoundingClientRect();
      const { bottom } = whole.current.getBoundingClientRect();
      whole.current.style.setProperty('--foot', `${bottom - box.top - box.height / 2}px`);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(whole.current);
    return () => sizes.disconnect();
  }, [whole, marks]);

  useLayoutEffect(() => {
    if (!isDrawn) return undefined;
    const { top, height } = line.current.getBoundingClientRect();
    const way = Math.min(height, window.innerHeight - top);
    if (isReduced || top < 0 || way <= 0) {
      setHere(true);
      return undefined;
    }
    const pace = { duration: ms('--dur-settle') * SLOW, easing: token('--ease-calm'), fill: 'backwards' };
    const comes = line.current.animate({ clipPath: [`inset(${way}px 0 0)`, 'inset(0)'] }, pace);
    light.current.animate({ transform: [`translateY(${way}px)`, 'none'] }, pace);
    comes.finished.then(() => setHere(true), () => {});
    return undefined;
  }, [isDrawn, isReduced, line, light]);

  return { isDrawn, isHere };
}
