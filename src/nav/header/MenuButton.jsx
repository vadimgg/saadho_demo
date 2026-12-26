import { cx } from '#lib/cx.js';
import { useNavContent } from '#nav/navContent.js';
import { WaveIcon } from '#nav/WaveIcon.jsx';
import { PulseEcho } from './PulseEcho.jsx';
import './menu-button.css';

/**
 * ☰ on phones & tablets: the logo's two waves, which cross into the close mark while
 * the menu is open (WaveIcon.jsx). buttonRef lets the menu's ripple
 * drain back into it. echo: while Donate's pulse passes beneath, its cream twin's style (PulseEcho).
 * closeOnly: something else opens the menu (the bottom bar's Menu), so this is only the
 * menu's ×: out of sight at rest (menu-button.css), and never seen as waves, so it stays crossed.
 */
export function MenuButton({ open, onClick, buttonRef, echo, closeOnly = false }) {
  const { menu } = useNavContent();
  const crossed = open || closeOnly;
  return (
    <button
      ref={buttonRef}
      className={cx('nav__burger', closeOnly && 'nav__burger--close-only')}
      aria-label={open ? menu.close : menu.open}
      aria-expanded={open}
      aria-controls="site-menu"
      onClick={onClick}
    >
      <WaveIcon open={crossed} />
      {echo && (
        <PulseEcho style={echo}>
          <WaveIcon open={crossed} />
        </PulseEcho>
      )}
    </button>
  );
}
