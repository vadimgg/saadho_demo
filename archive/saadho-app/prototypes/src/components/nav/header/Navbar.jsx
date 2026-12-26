import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Logo } from '../../Logo.jsx';
import { cx } from '../../../lib/cx.js';
import { useNavContent } from '../navContent.js';
import { useNavMenus } from './useNavMenus.js';
import { useNavSheet } from './useNavSheet.js';
import { useAccountSwap } from './useAccountSwap.js';
import { usePulseMarks } from './usePulseMarks.js';
import { NavSections } from './NavSections.jsx';
import { DonateMenu } from './DonateMenu.jsx';
import { AccountMenu } from './AccountMenu.jsx';
import { SignInMenu } from './SignInMenu.jsx';
import { MenuButton } from './MenuButton.jsx';
import { PulseEcho } from './PulseEcho.jsx';
import './navbar.css';

/**
 * A still header. Nothing moves; only light changes.
 *
 * Laptop: logo · the section links · Donate · Sign in (or, once signed in, your circle), always in place.
 * Phone:  logo · Sign in (or your circle) · ☰, always (after scrolling, the bottom bar rises
 *         as well; where the bar's Menu is the way in, ☰ is only the open menu's ×: menuInBar).
 *         Donate lives in the phone menu's foot. While the phone menu is open,
 *         Sign in or your circle steps away: the menu's foot holds them.
 *
 * At the top it is clear, with a soft shade behind it over photos. Once you scroll,
 * a pane of glass fades in: smoky over dark surfaces, milky over the cream page.
 * Hovering a link turns the header into one solid cream sheet: the bar fades to cream
 * as its text turns to ink, then the sheet unfolds below it, the section's pages
 * settling in one quiet list under the logo, its photo resting on the right, printed
 * onto the paper. Moving between links keeps the sheet open; its height follows each
 * list. Letting go folds it back up into the bar.
 *
 * Sign in and the account open a small card under themselves on hover (or tap; on phones,
 * a tap): a quick sign-in (number → one-time code), or your Sadhana Space pages and Sign
 * out. The card unfolds like the sheet; signing in or out, it folds away first, then your
 * circle (or "Sign in") eases into place while the items beside it drift over to make room.
 *
 * What it shows comes from the navigation content (useNavContent: navData.js now, the
 * CMS later); the same content drives the phone menu and bottom bar.
 * active: the current page's section key; activeHref: the current page's own address, whose
 * link the panels mark (as the phone menu and the bar's cards do).
 * The parts: NavSections, DonateMenu, AccountMenu / SignInMenu, MenuButton; their state
 * lives in useNavMenus (what's open), useNavSheet (how the sheet moves) and
 * useAccountSwap (signing in and out).
 *
 * surface: what lies beneath the header right now ('dark' | 'light').
 * glassTone: 'auto' (adapts as above) | 'light' (always milky once scrolled).
 * burgerRef: attached to the ☰ button, so the app can drain the menu's ripple back into it.
 * rowRef: attached to the row, so the app can tell whether the full header fits (useNavLayout).
 * compact: the logo · Sign in · ☰ layout is showing (its CSS follows <html data-nav-layout>).
 * menuInBar: the bottom bar's Menu is the way into the phone menu, so the row is logo · Sign in,
 *   and ☰ shows only while the menu is open, as the × that closes it (MenuButton, closeOnly).
 * pulse: Donate's pulse while it plays in the phone menu (useMenuSteps), so the logo and
 *   ☰ turn cream exactly where its clay passes beneath them (usePulseMarks, PulseEcho).
 */
export function Navbar({
  active,
  activeHref,
  user,
  onSignIn,
  onSignOut,
  surface = 'light',
  glassTone = 'auto',
  scrolled,
  menuOpen,
  menuDelay,
  onToggleMenu,
  burgerRef,
  rowRef,
  compact,
  menuInBar = false,
  pulse,
}) {
  const header = useRef(null);
  const nav = useNavContent();
  const panelKeys = useMemo(() => nav.panels.map((s) => s.key), [nav]);
  const menus = useNavMenus(header, { panelKeys, compact });
  const { close } = menus;

  // Any open panel or card lets go when the page scrolls past the top or the phone menu
  // opens (and when the layout changes: useNavMenus)
  useEffect(() => {
    close();
  }, [scrolled, menuOpen, close]);

  const openSection = nav.panels.find((s) => s.key === menus.openKey);
  const panelOpen = Boolean(openSection);
  const sheet = useNavSheet({
    rootRef: header,
    sectionKey: openSection?.key ?? null,
    menuOpen,
    rippleKey: nav.donate?.key,
  });

  // Donate's ripple spreads from the pill's centre (navbar.css, --donate-x), measured
  // as it opens
  const donatePill = useRef(null);
  const [donateX, setDonateX] = useState(null);
  useLayoutEffect(() => {
    if (!sheet.ripple || !donatePill.current || !header.current) return;
    const pill = donatePill.current.getBoundingClientRect();
    setDonateX(pill.left + pill.width / 2 - header.current.getBoundingClientRect().left);
  }, [sheet.ripple]);
  const swap = useAccountSwap(Boolean(user), close);
  const logo = useRef(null);
  const echoes = usePulseMarks(pulse, { logo, burger: burgerRef });

  // The panels' photos are fetched only once you first reach for the header (a pointer
  // over it, or focus in it), a moment before a panel can open; never in the compact
  // layout, where the panels don't show.
  const [reached, setReached] = useState(false);
  const reach = () => !compact && !reached && setReached(true);

  // The open sheet is cream, so the header turns to ink with it.
  const overDark = surface === 'dark' && !panelOpen && !menuOpen && !(glassTone === 'light' && scrolled);
  // The glass stays (in its own tone) while a panel's sheet covers it, so the page under
  // the bar is blurred at every moment of the sheet fading in or out. The phone menu's
  // ripple is its own paper, spreading under the bar: there the glass clears once the
  // ripple has passed beneath it (navbar.css, .nav--menu)
  const glass = scrolled && !menuOpen;
  const glassDark = surface === 'dark' && glassTone !== 'light';

  return (
    <header
      ref={header}
      className={cx(
        'nav',
        overDark && 'nav--light',
        glass && 'nav--glass',
        glass && glassDark && 'nav--glass-dark',
        panelOpen && 'nav--panel',
        scrolled && 'nav--scrolled',
        menuOpen && 'nav--menu',
        sheet.folding && 'nav--folding',
        sheet.switching && 'nav--switching',
        sheet.ripple && 'nav--ripple',
      )}
      style={{
        ...(sheet.height ? { '--panel-h': `${sheet.height}px` } : null),
        ...(donateX != null ? { '--donate-x': `${donateX}px` } : null),
        // When the phone menu's ripple has spread under the bar (App.jsx, ripple.js)
        ...(menuDelay != null ? { '--menu-delay': `${menuDelay}ms` } : null),
      }}
      onPointerEnter={reach}
      onFocus={reach}
    >
      <div className="nav__scrim" aria-hidden="true" />
      <div className="nav__sheet" aria-hidden="true" />
      <div className="nav__fold" aria-hidden="true" />
      <div className="nav__ripple" aria-hidden="true" />
      <div ref={rowRef} className="container nav__inner">
        <a ref={logo} className="nav__logo" href="#/" aria-label="Saadho home">
          <Logo />
          {echoes?.logo && (
            <PulseEcho style={echoes.logo}>
              <Logo />
            </PulseEcho>
          )}
        </a>
        <NavSections active={active} activeHref={activeHref} menus={menus} loadPhotos={reached} onPanelHeight={sheet.onPanelHeight} />
        {nav.donate && (
          <DonateMenu
            donate={nav.donate}
            menus={menus}
            pillRef={donatePill}
            loadPhoto={reached}
            onPanelHeight={sheet.onPanelHeight}
          />
        )}
        {user ? (
          <AccountMenu user={user} menus={menus} swap={swap} onSignOut={onSignOut} away={menuOpen} />
        ) : (
          <SignInMenu menus={menus} swap={swap} onSignIn={onSignIn} away={menuOpen} />
        )}
        <MenuButton
          open={menuOpen}
          onClick={onToggleMenu}
          buttonRef={burgerRef}
          echo={echoes?.burger}
          closeOnly={menuInBar}
        />
      </div>
    </header>
  );
}
