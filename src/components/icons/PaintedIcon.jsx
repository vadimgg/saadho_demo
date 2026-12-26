import { cx } from '#lib/cx.js';
import { PAINTED_ICONS } from './paintedIcons.js';
import './painted-icon.css';

/**
 * A small painting in its own colours (paintedIcons.js), where an emblem or one of the bar's drawings
 * would take the ink of the words round it. Decorative. An unknown name draws nothing.
 *
 * name:   which painting
 * drawn:  left out, it simply stands there. true / false lets the parent say when it comes up.
 * Parents size it: it is square.
 */
export function PaintedIcon({ name, drawn, className }) {
  const src = PAINTED_ICONS[name];
  if (!src) return null;
  return <img className={cx('painted-icon', drawn !== undefined && 'painted-icon--paint', drawn && 'is-drawn', className)} src={src} alt="" />;
}
