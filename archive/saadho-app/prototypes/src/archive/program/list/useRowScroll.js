import { useCallback, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';

/**
 * A row of things wider than the room, scrolled sideways and snapping to each (ListFocus on a
 * laptop): which of them stands first in the row, how far the reader has come, and a way to
 * bring one to the start. The parent holds the row (a ref) and puts `onScroll` on it.
 *
 * rowRef:  the scrolling element; its children are the things
 * shown:   how many stand in the row at once
 * Returns { first, reach, onScroll, scrollTo(i) }. `reach` is one past the last thing that has
 * been in the row so far: things arrive once, as they come into it.
 */
export function useRowScroll(rowRef, shown) {
  const [first, setFirst] = useState(0);
  const [reach, setReach] = useState(shown);

  const onScroll = useCallback(() => {
    const row = rowRef.current;
    const [a, b] = row?.children ?? [];
    if (!a || !b) return;
    const i = Math.round(row.scrollLeft / (b.offsetLeft - a.offsetLeft));
    setFirst(i);
    setReach((r) => Math.max(r, i + shown));
  }, [rowRef, shown]);

  const scrollTo = useCallback(
    (i) => {
      const row = rowRef.current;
      const item = row?.children[i];
      if (!item) return;
      row.scrollTo({ left: item.offsetLeft - row.children[0].offsetLeft, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [rowRef],
  );

  return { first, reach, onScroll, scrollTo };
}
