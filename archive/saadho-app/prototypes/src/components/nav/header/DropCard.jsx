import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import './drop-card.css';

/**
 * The small card under Sign in / your circle. Its paper unfolds from under the label
 * like the header's sheet, and its contents settle in behind the edge (drop-card.css).
 * The paper's height follows the contents (--drop-h), so when the sign-in form moves
 * between steps, the card glides to its new size instead of jumping.
 */
export function DropCard({ id, className, inert, children }) {
  const card = useRef(null);
  const body = useRef(null);
  useLayoutEffect(() => {
    const el = body.current;
    const set = () => card.current?.style.setProperty('--drop-h', `${el.offsetHeight}px`);
    set();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={card} id={id} className={cx('nav__drop', className)} inert={inert}>
      <div ref={body} className="nav__drop-body">
        {children}
      </div>
    </div>
  );
}
