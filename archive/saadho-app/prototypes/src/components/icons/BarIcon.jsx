import { cx } from '../../lib/cx.js';
import { BAR_ICONS } from './barIcons.js';
import './bar-icon.css';

/**
 * One of the bottom bar's painted drawings (barIcons.js: 'home', 'satsang', 'sadhana' the Programs
 * lotus, 'namo'), laid in the colour of the text around it (`currentColor`), at the width the
 * parent gives it (`--bar-icon-w`, 42px, as the bar draws them). Decorative. An unknown name
 * draws nothing.
 */
export function BarIcon({ name, className }) {
  const src = BAR_ICONS[name];
  if (!src) return null;
  return <span className={cx('bar-icon', className)} style={{ '--bar-icon': `url(${src})` }} aria-hidden="true" />;
}
