import { cx } from '#lib/cx.js';
import { YouIcon } from '#components/icons/BrushIcons.jsx';
import './avatar.css';

/**
 * A person in a fine clay circle.
 *   With `user`: their photo, else their initial, else a quiet figure (AvatarFace).
 *   Without:     the quiet brush figure, the same for everyone (the "you" mark in the
 *                header and the phone menu; who you are waits inside).
 * size:      'sm' 40px | 'md' 46px | 'lg' 64px.
 * as:        the element to render ('span' by default; the header's trigger is an 'a').
 * pressable: it opens your space, so it answers hover and press, the same wherever it is
 *            (the header, the phone menu): avatar.css. Inside a larger control (the
 *            circle beside its words), mark that control .avatar-host so all of it answers.
 * open:      what it opens is open: ink soaks up into the figure.
 */
export function Avatar({ user, size = 'sm', as: Tag = 'span', pressable = false, open = false, className, children, ...rest }) {
  return (
    <Tag
      className={cx(
        'avatar',
        `avatar--${size}`,
        !user && 'avatar--figure',
        user?.photo && 'avatar--photo',
        pressable && 'avatar--pressable',
        pressable && open && 'is-open',
        className,
      )}
      {...rest}
    >
      {user ? <AvatarFace user={user} /> : <YouIcon className="avatar-figure" />}
      {children}
    </Tag>
  );
}

/**
 * What fills the circle for whoever is signed in. Never empty: their profile photo if
 * they've added one; else the first letter of their name; else (no name yet) the first
 * letter of the email they signed in with; else a quiet figure.
 */
export function AvatarFace({ user }) {
  if (user.photo) return <img className="avatar-photo" src={user.photo} alt="" decoding="async" />;
  const from = user.name?.trim() || (user.contact?.includes('@') ? user.contact.trim() : '');
  const letter = from.charAt(0).toUpperCase();
  return letter || <YouIcon className="avatar-figure" />;
}

/**
 * Who you are signed in as, in words. Never empty: their name; else (no name yet) the
 * number or email they signed in with; else simply "Signed in".
 */
export const whoLabel = (user) => user.name?.trim() || user.contact?.trim() || 'Signed in';
