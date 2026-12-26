import { cx } from '#lib/cx.js';
import { SignOutIcon } from '#components/icons/BrushIcons.jsx';
import './sign-out.css';

/**
 * Sign out: small capitals beside a door, in quiet ink, the same in the header's card and
 * the phone menu. Hover (or focus) turns it clay as the arrow steps out of the door; a
 * press sinks it and the arrow steps a little further (sign-out.css).
 * children: the words (from the navigation content); parents place it (className, style).
 */
export function SignOutButton({ className, style, onClick, children }) {
  return (
    <button type="button" className={cx('sign-out', 't-label', className)} style={style} onClick={onClick}>
      <SignOutIcon />
      <span>{children}</span>
    </button>
  );
}
