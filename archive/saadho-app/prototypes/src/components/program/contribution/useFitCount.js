import { useLayoutEffect, useState } from 'react';

/**
 * How many of a repeated mark fit along an element (a mala's beads down a column, a
 * perforation's holes along a tear): its length, the longer of its width and height, over
 * the pitch its CSS sets in px (--fit-pitch: one mark and the room after it), so the marks
 * are as many as the layout gives room for, never a count chosen in advance. Measured again
 * whenever the element changes size (a resize, the fonts arriving, the switch from a phone's
 * stack to a laptop's columns). The element's own size must not follow its marks, or each
 * count would set the next.
 *
 * ref: the element the marks are laid along.
 * Returns the count, 0 until measured.
 */
export function useFitCount(ref) {
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const pitch = parseFloat(getComputedStyle(el).getPropertyValue('--fit-pitch'));
      if (!(pitch > 0)) return;
      setCount(Math.max(0, Math.floor(Math.max(el.clientWidth, el.clientHeight) / pitch)));
    };
    measure();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return count;
}
