import { excerpt } from '#lib/talks/excerpt.js';
import { cx } from '#lib/cx.js';
import './marked.css';

/** Words with those that were searched for marked. marks, most: as lib/talks/excerpt.js takes them.
    at: which of the marks is the one being looked at, by its number */
export const Marked = ({ text, marks, most, at }) => {
  let n = 0;
  return excerpt(text, marks, most).map((piece, i) =>
    piece.marked ? (
      <mark key={i} className={cx('marked', n++ === at && 'is-at')}>
        {piece.text}
      </mark>
    ) : (
      piece.text
    ),
  );
};
