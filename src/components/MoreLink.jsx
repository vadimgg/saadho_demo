import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './more-link.css';

const SECOND = { tabIndex: -1, 'aria-hidden': true };

/**
 * A quiet line with a link in it, under a list: "Not sure where to begin? Program
 * Finder →". The hint is quiet ink and the link clay; hover leans its arrow on and
 * deepens the clay; a press sinks it (more-link.css). Without `href` it is a button
 * that brings more in place. Parents place it (className, style).
 * second: a title beside it already leads there. This one is for the eye and the finger; Tab and a
 * screen reader have the title, and don't meet the same way twice.
 */
export function MoreLink({ hint, label, href, second, onClick, className, style }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag type={href ? undefined : 'button'} className={cx('more-link', 't-meta', className)} href={href} {...(second && SECOND)} onClick={onClick} style={style}>
      {hint}
      <span className="t-strong">
        {label} <ArrowIcon className="icon-arrow--sm" />
      </span>
    </Tag>
  );
}
