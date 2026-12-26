import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TABBAR_HIDDEN } from '#lib/breakpoints.js';
import { useHydrated, useMediaQuery, useScrollState, useSurfaceUnder } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { usePreviewNow, usePreviewPerson } from '#lib/preview.js';
import { sessionStatus, upcomingSatsangs } from '#lib/satsang.js';
import { Navbar } from './header/Navbar.jsx';
import { MenuOverlay } from './menu/MenuOverlay.jsx';
import { headerCoveredAt, originOf } from './menu/ripple.js';
import { NavContentContext, completed } from './navContent.js';
import { TabBar } from './tabbar/TabBar.jsx';
import { useNavLayout } from './useNavLayout.js';

/**
 * Everything that stands round a page and moves together: the header, the phone menu and the bottom
 * bar, one island, so they share what is open, who is signed in and what lies beneath them.
 *
 * SiteLayout provides two elements by their ids:
 *   page       what the menu covers, the page and its footer: out of reach (inert) while it is open
 *   site-end   where the menu and the bar are put, after the page, as they are read last. They come
 *              with script, which they need; the header is in the built HTML
 *
 * nav:     the navigation's content (readNav.js)
 * section: the key of the section the page belongs to, marked as current
 * address: the page's own address, whose link is marked wherever pages are listed
 */
export function SiteChrome({ nav: content, section, address }) {
  const nav = useMemo(() => completed(content), [content]);
  const hydrated = useHydrated();
  const { user, signIn, signOut } = usePreviewPerson();
  const now = usePreviewNow();
  // From Sunday 7:30 AM IST, as the doors open, until the Satsang ends
  const live = now !== null && sessionStatus(upcomingSatsangs(now, 1)[0], now) !== 'upcoming';

  const scrolled = useScrollState(80, 32);
  const surface = useSurfaceUnder(40, 'top');
  const surfaceBelow = useSurfaceUnder(36, 'bottom');

  // The full header, or logo · Sign in with the phone menu and the bottom bar
  const navRow = useRef(null);
  const compact = useNavLayout(navRow);
  // The bar's Menu is the way into the menu, and the header's ☰ only the open menu's ×; except on a
  // phone on its side, where the bar steps aside and the ☰ stays
  const menuInBar = !useMediaQuery(TABBAR_HIDDEN);

  // The phone menu, and the level it shows: null (sections), a section, 'signin' or 'account'
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuView, setMenuView] = useState(null);
  // The menu belongs to the compact layout: when the full header comes back, it closes. Adjusted
  // during render, so the full header never draws a frame in the menu's state
  if (menuOpen && !compact) setMenuOpen(false);
  // Its ripple spreads from the button pressed and drains back into the same place, whichever
  // button closes it. The header waits to clear its glass until the ripple has spread under it
  const [menuOrigin, setMenuOrigin] = useState(null);
  const [menuDelay, setMenuDelay] = useState(null);
  // Donate's pulse in the menu, while it plays: the header times its marks by it
  const [menuPulse, setMenuPulse] = useState(null);
  const burgerRef = useRef(null); // the header's ☰ / ×
  const barMenuRef = useRef(null); // the bar's Menu
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(
    (e) => {
      if (menuOpen) return setMenuOpen(false);
      const origin = originOf(e.currentTarget);
      setMenuOrigin(origin);
      setMenuDelay(Math.max(0, Math.round(headerCoveredAt(origin) - 30)));
      setMenuView(null);
      setMenuOpen(true);
    },
    [menuOpen],
  );

  useLayoutEffect(() => {
    document.getElementById('page').inert = menuOpen;
  }, [menuOpen]);
  // Closed with the ×, which then goes out of sight: focus moves on to the bar's Menu
  useLayoutEffect(() => {
    if (!menuOpen && menuInBar && document.activeElement === burgerRef.current) {
      barMenuRef.current?.focus({ preventScroll: true });
    }
  }, [menuOpen, menuInBar]);

  const where = { active: section, activeHref: address };
  const account = { user, onSignIn: signIn, onSignOut: signOut };
  return (
    <NavContentContext.Provider value={nav}>
      <Navbar
        {...where}
        {...account}
        surface={surface}
        scrolled={scrolled}
        menuOpen={menuOpen}
        menuDelay={menuDelay}
        onToggleMenu={toggleMenu}
        burgerRef={burgerRef}
        rowRef={navRow}
        compact={compact}
        menuInBar={menuInBar}
        pulse={menuOpen ? menuPulse : null}
      />
      {hydrated &&
        createPortal(
          <>
            <MenuOverlay
              {...where}
              {...account}
              open={menuOpen}
              origin={menuOrigin}
              onClose={closeMenu}
              view={menuView}
              onViewChange={setMenuView}
              live={live}
              returnFocusRef={menuInBar ? barMenuRef : burgerRef}
              onPulse={setMenuPulse}
            />
            {/* There from the top of the page, as its Menu is the way into the menu; it steps away
                while the menu is open */}
            <TabBar
              {...where}
              shown={(scrolled || menuInBar) && !menuOpen}
              surface={surfaceBelow}
              live={live}
              menuOpen={menuOpen}
              onToggleMenu={toggleMenu}
              menuRef={barMenuRef}
            />
          </>,
          document.getElementById('site-end'),
        )}
    </NavContentContext.Provider>
  );
}

export default island(SiteChrome);
