import { cx } from '#lib/cx.js';
import './talk-list.css';

/** The grid talks stand in: one column on a phone, two from a tablet on. */
export const TalkList = ({ className, children, ref }) => <div ref={ref} className={cx('talk-list', className)}>{children}</div>;
