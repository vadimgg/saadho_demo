import { useCallback, useLayoutEffect, useRef } from 'react';

/**
 * Two columns that flow each on their own, of one list whose order (to read, to Tab) goes across: an
 * item that opens moves only what is under it in its column. CSS puts the items in their columns, all
 * from the top of the list, and each stands as far down as is measured here (--top, once the list is
 * marked data-flows). Before that, and in one column, the list is an ordinary grid.
 *
 * As long as nothing is open the items stand in rows, as in the grid: two side by side take the height
 * of the taller. What an open one took when it was folded is remembered, so its neighbour's column
 * doesn't move as it opens.
 *
 * list: a ref to the list, its children the items; `is-open` on one that is open
 */
export function useColumns(list) {
  // By item: { height, width }, as it last was folded
  const folded = useRef(new WeakMap());

  const flow = useCallback(() => {
    const items = [...list.current.children].map((el) => {
      const { height, width } = el.getBoundingClientRect();
      const open = el.classList.contains('is-open');
      if (!open) folded.current.set(el, { height, width });
      const rest = folded.current.get(el);
      return { el, open, height, atRest: rest?.width === width ? rest.height : 0 };
    });
    const down = [0, 0];
    items.forEach(({ el, open, height, atRest }, i) => {
      const beside = items[i ^ 1];
      el.style.setProperty('--top', `${down[i % 2]}px`);
      down[i % 2] += open ? height : Math.max(atRest, beside?.atRest ?? 0);
    });
    list.current.setAttribute('data-flows', '');
  }, [list]);

  // With every drawing, before it is seen; and as widths, fonts and words change the heights
  useLayoutEffect(flow);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(flow);
    const items = () => {
      watch.disconnect();
      [...list.current.children].forEach((el) => watch.observe(el));
    };
    items();
    const more = new MutationObserver(items);
    more.observe(list.current, { childList: true });
    return () => {
      watch.disconnect();
      more.disconnect();
    };
  }, [list, flow]);
}
