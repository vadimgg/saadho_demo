import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import './word-button.css';

/** Something to press that is words alone, with a sign before them if it has one: the brush draws its line under it as one
    comes near, and it stays while what it opens is open (`aria-expanded`). bare: no line. The rest is the button's. */
export const WordButton = ({ icon, className, children, bare = false, ...button }) => (
  <button type="button" {...button} className={cx('word-button t-body-s', className)}>
    {icon}
    <span className="word-button__words">
      {children}
      {!bare && <BrushLine ink />}
    </span>
  </button>
);
