import { cx } from '#lib/cx.js';
import './nav-word.css';

/**
 * A word of the header that opens something: a section link, or "Sign in". In the small-caps
 * voice, quiet at rest and brighter under the pointer, with a fine line of ink drawn under it,
 * and filled with clay from its centre as what it opens unfolds (nav-word.css).
 *
 * as: the element ('a' for a link, 'button' for "Sign in"); children: the word, as text.
 * It stands in a .nav__item, whose is-open says what it opens is open. Everything else goes on
 * the element.
 */
export function NavWord({ as: Tag = 'a', className, children, ...props }) {
  return (
    <Tag className={cx('nav__word t-label', className)} {...props}>
      {children}
      {/* The clay copy that blooms over it */}
      <span className="nav__word-bloom" aria-hidden="true">
        {children}
      </span>
    </Tag>
  );
}
