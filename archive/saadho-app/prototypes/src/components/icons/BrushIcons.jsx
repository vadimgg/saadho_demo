import { cx } from '../../lib/cx.js';
import { BRUSH_ICONS } from './brushIcons.js';
import './brush-icons.css';

/*
  The interface icons, drawn with the logo's brush (brushIcons.js, from saadho-animations).
  Each keeps its named groups, so the places that use it can move them: the arrow leans
  on a button and is drawn on in a list row, Sign out's arrow steps out of its door, the
  You figure bows and soaks up ink. All are decorative: the words beside them say it.
*/
function BrushIcon({ name, className, ...rest }) {
  const { viewBox, inner } = BRUSH_ICONS[name];
  return (
    <svg
      className={className}
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-brush-icons.mjs)
      dangerouslySetInnerHTML={{ __html: inner }}
      {...rest}
    />
  );
}

/** The arrow: a short wave for a shaft, and its head (a-shaft, a-head). */
export const ArrowIcon = ({ className }) => <BrushIcon name="arrow" className={cx('icon-arrow', className)} />;

/** Sign out: a door, with an arrow stepping out of it (so-door, a-shaft, a-head). */
export const SignOutIcon = ({ className }) => <BrushIcon name="signOut" className={cx('icon-signout', className)} />;

/** You: head and shoulders, the same quiet figure for everyone (i-head, i-body). */
export const YouIcon = ({ className }) => <BrushIcon name="you" className={cx('icon-you', className)} />;

/** The line under a text button: the logo's lower wave pressed flat (l-base, l-ink). */
export const InkLine = ({ className, ref }) => (
  <BrushIcon ref={ref} name="line" className={cx('ink-line', className)} preserveAspectRatio="none" />
);
