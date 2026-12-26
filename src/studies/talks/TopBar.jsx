import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './top-bar.css';

/**
 * Over what a head has opened: the way back, and the search.
 * words: the head's own;  to: the name of what a press leads back to
 * back:  the props of that press: a subject's link, or { onClick }
 */
export function TopBar({ words, to, back, onSearch }) {
  const Tag = back.href ? 'a' : 'button';
  return (
    <div className="talks-top-bar">
      <Tag {...(!back.href && { type: 'button' })} {...back} className="talks-top-bar__back t-body-s">
        <ArrowIcon />
        <span>
          <span className="visually-hidden">{words.heads.back} </span>
          {to}
        </span>
      </Tag>
      <button type="button" className="talks-top-bar__search" aria-label={words.search.open} onClick={onSearch}>
        <PenIcon name="search" />
      </button>
    </div>
  );
}
