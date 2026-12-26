import { Children, useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import './talk-list.css';

/**
 * The grid talks stand in: one column on a phone, two from a tablet on, three on a laptop where the list
 * has the page's whole width (--talk-columns).
 * cell: something of the head's own that stands among them: on a laptop at the end of the first row,
 *       narrower in a row of its own, before the talks or, with `lead`, after the first
 * lead: the first stands large, over the whole first row. The cell stands on it then, and how high it
 *       is, is told to the list (--cell-h), so the talk's words keep clear of it
 */
export function TalkList({ className, cell, lead, children, ref }) {
  const own = useRef(null);
  useCellHeight(own, Boolean(cell));
  const place = cell && (
    <div key="cell" className="talk-list__cell" ref={own}>
      {cell}
    </div>
  );
  const talks = cell ? Children.toArray(children) : children;
  return (
    <div ref={ref} className={cx('talk-list', cell && 'talk-list--cell', className)}>
      {!cell ? talks : lead ? [talks[0], place, ...talks.slice(1)] : [place, ...talks]}
    </div>
  );
}

function useCellHeight(ref, on) {
  useLayoutEffect(() => {
    if (!on) return;
    const el = ref.current;
    const watch = new ResizeObserver(() => el.parentElement.style.setProperty('--cell-h', `${el.offsetHeight}px`));
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, on]);
}
