import { cx } from '#lib/cx.js';
import './nav-end.css';

/**
 * The right end of the header, where "Sign in" and your circle trade places: what stands there
 * (a word or a circle, its first child) and the small card it opens (nav-end.css).
 *
 * name: its key among the header's menus ('signin' | 'account'), and nav__item--<name>.
 * menus: useNavMenus(); swap: useAccountSwap() (signing in or out: it fades as it leaves, eases
 *   in as it arrives, and the space it takes glides).
 * away: the phone menu is open, whose own foot holds the same, so this steps away (fades, out
 *   of reach).
 * Anything else is the menu item's own (form, holdOpen: useNavMenus).
 */
export function NavEnd({ name, menus, swap, away = false, children, ...options }) {
  const className = cx(
    'nav__end',
    `nav__item--${name}`,
    swap.arriving && 'is-arriving',
    swap.leaving && 'is-leaving',
    away && 'is-away',
  );
  return (
    <div ref={swap.itemRef} inert={away} {...menus.itemProps(name, { className, ...options })}>
      {children}
    </div>
  );
}
