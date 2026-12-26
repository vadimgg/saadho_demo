import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './top-bar.css';

/**
 * Over what a head has opened: the way back, and the search.
 * words: the head's own;  to: the name of what a press leads back to
 * back:  the props of that press: a subject's link, or { onClick }
 * onSearch: the press on the search, and onNear just before it
 * children: the name of what is open, where it stands in the bar, in its true middle. Below 760px the
 *           way back is then its arrow alone, its words read aloud
 */
export function TopBar({ words, to, back, onNear, onSearch, className, children }) {
  const Tag = back.href ? 'a' : 'button';
  return (
    <div className={cx('talks-top-bar', children && 'talks-top-bar--named', className)}>
      <Tag {...(!back.href && { type: 'button' })} {...back} className="talks-top-bar__back t-body-s">
        <ArrowIcon />
        <span className="talks-top-bar__to">
          <span className="visually-hidden">{words.heads.back} </span>
          {to}
        </span>
      </Tag>
      {children}
      <button type="button" className="talks-top-bar__search" aria-label={words.search.open} onPointerDown={onNear} onClick={onSearch}>
        <PenIcon name="search" />
      </button>
    </div>
  );
}
