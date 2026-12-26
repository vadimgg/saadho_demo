import { excerpt } from '#lib/talks/excerpt.js';
import './marked.css';

/** Words with those that were searched for marked. marks, most: as lib/talks/excerpt.js takes them. */
export const Marked = ({ text, marks, most }) =>
  excerpt(text, marks, most).map((piece, i) =>
    piece.marked ? (
      <mark key={i} className="marked">
        {piece.text}
      </mark>
    ) : (
      piece.text
    ),
  );
