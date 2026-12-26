import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './more-link.css';

/**
 * A quiet line with a link in it, under a list: "Not sure where to begin? Program
 * Finder →". The hint is quiet ink and the link clay; hover leans its arrow on and
 * deepens the clay; a press sinks it (more-link.css). Without `href` it is a button
 * that brings more in place. Parents place it (className, style).
 */
export function MoreLink({ hint, label, href, onClick, className, style }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag type={href ? undefined : 'button'} className={cx('more-link', 't-meta', className)} href={href} onClick={onClick} style={style}>
      {hint}
      <span className="t-strong">
        {label} <ArrowIcon className="icon-arrow--sm" />
      </span>
    </Tag>
  );
}
