import { cx } from '#lib/cx.js';
import './chip.css';

/**
 * A word to choose, on a pill: a subject, a question. A link when `href` is given, else a button.
 * on:    it is the one chosen: held in clay (tell it to a screen reader too: aria-current, aria-pressed)
 * count: how many things are behind it, quieter than its words
 * icon:  after its words (a × on one that a press takes off)
 */
export function Chip({ on = false, count, icon, className, children, ...rest }) {
  const Tag = rest.href ? 'a' : 'button';
  return (
    <Tag {...(!rest.href && { type: 'button' })} {...rest} className={cx('chip', 't-body-s', on && 'is-on', className)}>
      {children}
      {count !== undefined && <span className="chip__count">{count}</span>}
      {icon}
    </Tag>
  );
}
