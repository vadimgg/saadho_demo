import { useCallback, useLayoutEffect, useRef } from 'react';

/**
 * Columns that flow each on their own, of one list whose order (to read, to Tab) goes across: an item that
 * opens moves only what is under it in its column. CSS says how many there are; the items stand all in
 * its first row, each in its --column and as far down as is measured here (--top), once the list is
 * marked data-flows. Before that, and in one column, the list is an ordinary grid.
 *
 * As long as nothing is open the items stand in rows, as in the grid: those side by side take the height
 * of the tallest. What an open one took when it was folded is remembered, so its neighbours' columns
 * don't move as it opens.
 *
 * list: a ref to the list, its children the items; `is-open` on one that is open. A cell of the head's
 *       (TalkList) keeps its place, while it has one: the last of the first row, or a row of its own over them
 */
export function useColumns(list) {
  // By item: { height, width }, as it last was folded
  const folded = useRef(new WeakMap());

  const flow = useCallback(() => {
    // An item left in a column that is no longer there would still be counted as one
    list.current.removeAttribute('data-flows');
    const columns = getComputedStyle(list.current).gridTemplateColumns.split(' ').length;
    const items = [...list.current.children].map((el) => {
      const { height, width } = el.getBoundingClientRect();
      const open = el.classList.contains('is-open');
      if (!open) folded.current.set(el, { height, width });
      const rest = folded.current.get(el);
      return { el, open, height, atRest: rest?.width === width ? rest.height : 0 };
    });
    let over = 0;
    const cell = items.findIndex(({ el }) => el.classList.contains('talk-list__cell'));
    if (cell >= 0) {
      const [own] = items.splice(cell, 1);
      const { display, gridColumnStart } = getComputedStyle(own.el);
      if (gridColumnStart === '1') over = own.height;
      else if (display !== 'none') items.splice(columns - 1, 0, own);
    }
    const down = Array(columns).fill(over);
    items.forEach(({ el, open, height }, i) => {
      const at = i % columns;
      const row = items.slice(i - at, i - at + columns);
      el.style.setProperty('--column', at + 1);
      el.style.setProperty('--top', `${down[at]}px`);
      down[at] += open ? height : Math.max(...row.map(({ atRest }) => atRest));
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
