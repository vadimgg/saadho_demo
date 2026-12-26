import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './more-link.css';

/**
 * A quiet line with a link in it, under a list: "Not sure where to begin? Program
 * Finder →". The hint is quiet ink and the link clay; hover leans its arrow on and
 * deepens the clay; a press sinks it (more-link.css). Parents place it (className, style).
 */
export function MoreLink({ hint, label, href, onClick, className, style }) {
  return (
    <a className={cx('more-link', 't-meta', className)} href={href} onClick={onClick} style={style}>
      {hint}
      <span className="t-strong">
        {label} <ArrowIcon className="icon-arrow--sm" />
      </span>
    </a>
  );
}
