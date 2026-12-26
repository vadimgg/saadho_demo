import { useLayoutEffect, useState } from 'react';

/**
 * How far each bead hangs below the one before it (px, centre to centre), measured, so the
 * thread between two is drawn to its length whatever the layout puts between them: a whole
 * moment's words on a phone, about half of one where the moments alternate. The first bead's
 * is from the top of the list. Measured again whenever the list or a moment changes size (a
 * resize, the fonts arriving, the switch between one side and both).
 *
 * listRef:  the list.
 * beadsRef: a ref holding the beads' elements, in order (ones that never scale or move, so
 *           their centres are where their markers stand).
 * Returns one number per bead, or an empty list until measured.
 */
export function useBeadRises(listRef, beadsRef) {
  const [rises, setRises] = useState([]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !('ResizeObserver' in window)) return;
    const measure = () => {
      let above = list.getBoundingClientRect().top;
      const next = beadsRef.current.filter(Boolean).map((bead) => {
        const r = bead.getBoundingClientRect();
        const y = r.top + r.height / 2;
        const rise = Math.round(y - above);
        above = y;
        return rise;
      });
      setRises((was) => (was.length === next.length && was.every((r, i) => r === next[i]) ? was : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    for (const item of list.children) ro.observe(item);
    return () => ro.disconnect();
  }, [listRef, beadsRef]);
  return rises;
}
