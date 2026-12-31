import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import threadMark from '#assets/marks/thread.svg?url';

/** The line itself, the site's painted thread, from the top of its place to its foot. Its parent (positioned) says where it begins and ends. */
export function LineThread({ ref, className }) {
  return (
    <span ref={ref} className={cx('line-thread', className)} aria-hidden="true">
      <img src={threadMark} alt="" />
    </span>
  );
}

/** The light at a line's end. isAtRest: the line has come as far as it goes. */
export function LineLight({ ref, isAtRest, className }) {
  return (
    <span ref={ref} className={cx('line-light', isAtRest && 'is-at-rest', className)} aria-hidden="true">
      <Ornament className="line-light__bead" name="dot" />
    </span>
  );
}
