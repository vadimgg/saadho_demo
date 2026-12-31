import { cx } from '#lib/cx.js';
import './hand-lit.css';

/**
 * Words that grow light where something has fallen on them: they stand there dim, to be read, and once `isLit` a light goes out from the middle of their upper edge
 * (or from their beginning, `from="start"`), gold at first, until all of it is in the page's cream. Once lit they stay so.
 * as: the element; the rest goes on it.
 */
export function HandLit({ as: Tag = 'span', isLit, from = 'middle', className, ...rest }) {
  return <Tag className={cx('hand-lit', `hand-lit--${from}`, isLit && 'is-lit', className)} {...rest} />;
}
