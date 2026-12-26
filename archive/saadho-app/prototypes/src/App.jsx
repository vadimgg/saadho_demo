import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './components/nav/header/Navbar.jsx';
import { TabBar } from './components/nav/tabbar/TabBar.jsx';
import { BAR_LOOK, TRAY_DESIGN } from './components/nav/tabbar/barLook.js';
import { MenuOverlay } from './components/nav/menu/MenuOverlay.jsx';
import { DEFAULT_MARK_SET, MarkSetContext } from './components/icons/markSets.js';
import { NavContentProvider } from './components/nav/NavContentProvider.jsx';
import { DEFAULT_NAV } from './components/nav/navData.js';
import { TypeSpecimen } from './pages/specimen/TypeSpecimen.jsx';
import { BreakSpecimen } from './pages/breaks/BreakSpecimen.jsx';
import { useHashRoute, useMediaQuery, useNow, useScrollState, useSurfaceUnder } from './lib/hooks.js';
import { TABBAR_HIDDEN } from './lib/breakpoints.js';
import { useNavLayout } from './components/nav/useNavLayout.js';
import { sessionStatus, upcomingSatsangs } from './lib/satsang.js';
import { SAMPLE_AVATAR } from './assets.js';
import { applySerifPreview } from './fontPreview.js';
import { DEFAULT_ROUTE, ROUTES } from './routes.js';
import { headerCoveredAt, originOf } from './components/nav/menu/ripple.js';
import { trayOf } from './study/study.js';

/*
  Preview helpers (URL params):
    ?now=2026-12-13T07:45:00+05:30   pretend it is this moment (try the doors-open and live states)
    ?user=1 / ?user=0                 start signed in / signed out (otherwise: as you left it;
                                      sign in from the header with any number and any 6 digits)
    ?avatar=photo                     the signed-in person has a profile photo (default: their initial)
    ?name=0                           …and hasn't given their name yet (their card shows how they signed in)
    ?namo=done                        …and has completed Namo Abhyas (user.milestones, which a bar shortcut's
                                      `before` is matched against; none has one now)
    ?glass=light                      milky header glass everywhere (default adapts: smoky over dark sections)
    ?menu=next                        phone menu: feature the next Satsang above Donate / Sign in
    ?bar=text                         phone bottom bar: words only, no icons
    ?tray=rise                        the bar's card of pages in another of its designs (ripple,
                                      rise, grow, ink, fan: tabbar/trays/trays.js; also from the
                                      study switcher's "Bar card", ?study=1 on a program page)
    ?serif=newsreader                 try another serif in place of Literata (ids in fontPreview.js)
    ?breaks=wave-line                 the page's turns between sections as a wave with a brush line
                                      (?breaks=wave-double: two waves)
    ?specimen=breaks                  the section breaks (brush strokes) to choose between
    ?specimen=type                    the type specimen in place of the page: every role, its
                                      values read live (with ?serif=… to judge a face across them all)
    #/satsang                         the Satsang page (with its dark footer)
    #/programs/panchakshari           the Panchakshari program page; any other address shows the
                                      Mahashivratri program page (routes.js)
    ?study=1, ?<kind>=, ?theme=, ?shrine=, ?tz=, ?marks=   study the program pages' designs,
                                      themes, time zones and markers (src/study/study.js)
    #/archive                         the designs set aside, in one gallery (src/archive)
    (Sunday 7:30–9:00 AM IST the bar's Satsang turns Live; try ?now=2026-12-13T08:10:00+05:30)
*/
const params = new URLSearchParams(window.location.search);
// Prototype: the serif candidate, set before first paint (stripped with fontPreview.js)
applySerifPreview(params.get('serif'));
// Prototype: the type specimen page (pages/specimen) in place of the page, with the default footer
const SPECIMEN = params.get('specimen') === 'type';
// Prototype: the section breaks to choose between (pages/breaks), likewise in place of the page
const BREAKS = params.get('specimen') === 'breaks';
// Prototype: the real page's turns between sections as a wave (components/program/Section.jsx)
if (['wave-line', 'wave-double'].includes(params.get('breaks'))) document.documentElement.dataset.breaks = params.get('breaks');

// Prototype sign-in: remembered in this browser only (storage may be unavailable)
// The sample person's profile: their name (asked when they register; their card shows it,
// and their initial comes from it), a profile photo if they've added one, and the number
// or email they sign in with (their card falls back to it if there's no name yet), and
// the milestones they've reached
const BASE_USER = { name: params.get('name') === '0' ? '' : 'Vani Sharma', contact: '+91 98765 43210' };
const SAMPLE_USER = {
  ...BASE_USER,
  ...(params.get('avatar') === 'photo' ? { photo: SAMPLE_AVATAR } : null),
  // What they have completed (the content's tabBar `before` is matched against it)
  milestones: params.get('namo') === 'done' ? ['namo-abhyas'] : [],
};
const USER_KEY = 'saadho-proto-user';
// The app holds only the sign-in itself ({ contact }); the person is always built from
// the profile above, so it can never be missing a field (as a real site would fetch it)
function initialSession() {
  if (params.get('user') === '1') return {};
  if (params.get('user') === '0') return null;
  try {
    return localStorage.getItem(USER_KEY) === '1' ? {} : null;
  } catch {
    return null;
  }
}
function rememberUser(signedIn) {
  try {
    localStorage.setItem(USER_KEY, signedIn ? '1' : '0');
  } catch {
    /* fine: the prototype just forgets on reload */
  }
}

// The bottom bar's look and its card's design (barLook.js), on <html> before the first paint,
// for every page. Prototype: ?tray= tries another design of the card (study.js)
document.documentElement.dataset.tabbar = BAR_LOOK;
document.documentElement.dataset.tray = trayOf(params) ?? TRAY_DESIGN;

// Following an attribute of <html> as it changes (the MutationObserver), for what a page
// elsewhere may change: the page's mark set (data-marks, icons/markSets.js). Archive: the bar
// looks the archive's gallery tries (src/archive/nav; the site's own is always brush-contrast).
// Prototype: the card's designs the study switcher tries (data-tray)
function useRootData(name) {
  const [value, setValue] = useState(() => document.documentElement.dataset[name] ?? null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const read = () => setValue(root.dataset[name] ?? null);
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: [`data-${name}`] });
    return () => mo.disconnect();
  }, [name]);
  return value;
}

export default function App() {
  const offset = useMemo(() => {
    // A '+' typed in an address arrives as a space (…T07:45:00+05:30): put it back
    const t = params.get('now')?.replace(' ', '+');
    const d = t ? new Date(t) : null;
    return d && !Number.isNaN(d.getTime()) ? d.getTime() - Date.now() : 0;
  }, []);
  const real = useNow();
  const now = new Date(real.getTime() + offset);

  const [session, setSession] = useState(initialSession);
  const user = useMemo(
    () => (session ? { ...SAMPLE_USER, ...(session.contact ? { contact: session.contact } : null) } : null),
    [session],
  );
  const signIn = useCallback((contact) => {
    setSession(contact ? { contact } : {});
    rememberUser(true);
  }, []);
  const signOut = useCallback(() => {
    setSession(null);
    rememberUser(false);
  }, []);
  // Prototype: the page for the address (routes.js)
  const route = useHashRoute(ROUTES);
  const Footer = SPECIMEN || BREAKS ? DEFAULT_ROUTE.Footer : route.Footer;
  const scrolled = useScrollState(80, 32);
  const surface = useSurfaceUnder(40, 'top');
  const surfaceBelow = useSurfaceUnder(36, 'bottom');
  // The next Satsang, and whether its doors are open (Sunday 7:30 AM IST until it ends)
  const next = upcomingSatsangs(now, 1)[0];
  const status = sessionStatus(next, now);
  const live = status !== 'upcoming';

  // The phone menu, and the level it shows: null (sections), a section, 'signin' or 'account'
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuView, setMenuView] = useState(null);
  // The navigation's content: navData.js for now; later the CMS's, passed in its place
  const navContent = DEFAULT_NAV;
  // Full header, or logo · Sign in · ☰ (narrow screens, or whenever the full row doesn't fit):
  // decided once here, for the header, the phone menu and the bottom bar alike
  const navRow = useRef(null);
  const compact = useNavLayout(navRow);
  // In the bottom bar's painted looks (brush…), its Menu is the way into the menu: the bar is
  // there from the top of the page, and the header's ☰ is only the open menu's ×. Not on a
  // phone on its side, where the bar steps aside and the ☰ stays.
  const barLook = useRootData('tabbar');
  const trayDesign = useRootData('tray');
  // The page's markers (a flame, a bead), drawn alike in the page and outside it (the bar's cards)
  const marks = useRootData('marks');
  const barHidden = useMediaQuery(TABBAR_HIDDEN);
  // Archive: startsWith('brush') is for the gallery's bar looks (src/archive/nav); the live look is brush-contrast
  const menuInBar = Boolean(barLook?.startsWith('brush')) && !barHidden;
  // The menu belongs to the compact layout: when the header goes back to full (a wider
  // window), the menu closes (freeing the page's scroll and the header's look). Adjusted
  // during render, so the full header never draws a frame in the menu's state.
  if (menuOpen && !compact) setMenuOpen(false);
  // The menu's ripple spreads from the button you pressed (the ☰, or the bar's Menu) and
  // drains back into the same place, whichever button closes it (the origin is kept until the
  // menu next opens). The header waits to clear its glass until the ripple has spread under it.
  const [menuOrigin, setMenuOrigin] = useState(null);
  const [menuDelay, setMenuDelay] = useState(null);
  const burgerRef = useRef(null); // the header's ☰ / ×
  const barMenuRef = useRef(null); // the bar's Menu
  // Closing, focus returns to the button that opens the menu: the ☰, or the bar's Menu
  // where the ☰ is only the open menu's × (MenuOverlay returns it from inside the menu)
  const openerRef = menuInBar ? barMenuRef : burgerRef;
  const openFrom = (e) => {
    const origin = originOf(e?.currentTarget);
    setMenuOrigin(origin);
    setMenuDelay(Math.max(0, Math.round(headerCoveredAt(origin) - 30)));
  };
  // Donate's pulse in the menu, while it plays: the header times its marks by it
  const [menuPulse, setMenuPulse] = useState(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  // ☰ and the bar's Menu: open at the sections, or close
  const toggleMenu = useCallback(
    (e) => {
      if (menuOpen) {
        setMenuOpen(false);
        return;
      }
      openFrom(e);
      setMenuView(null);
      setMenuOpen(true);
    },
    [menuOpen],
  );
  // …and closed with the × itself, where the × then goes out of sight, focus moves on to
  // the bar's Menu rather than stay on it
  useLayoutEffect(() => {
    if (!menuOpen && menuInBar && document.activeElement === burgerRef.current) {
      barMenuRef.current?.focus({ preventScroll: true });
    }
  }, [menuOpen, menuInBar]);
  return (
    <MarkSetContext.Provider value={marks ?? DEFAULT_MARK_SET}>
      <NavContentProvider content={navContent}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar
          active={route.active}
          activeHref={route.href}
          user={user}
          onSignIn={signIn}
          onSignOut={signOut}
          surface={surface}
          glassTone={params.get('glass') === 'light' ? 'light' : 'auto'}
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
        {/* The page rests behind the open menu: out of reach of focus and readers */}
        <div inert={menuOpen}>
          {/* Keyed by route, so a page arrives afresh (its hero plays again) as you go to it */}
          {/* A page loaded on demand (the archive's gallery) shows nothing until it arrives */}
          <Suspense fallback={null}>
            {SPECIMEN ? <TypeSpecimen serif={params.get('serif')} /> : <route.Page key={route.id} now={now} {...route.props} />}
          </Suspense>
          <Footer />
        </div>
        <MenuOverlay
          open={menuOpen}
          origin={menuOrigin}
          onClose={closeMenu}
          view={menuView}
          onViewChange={setMenuView}
          feature={params.get('menu') === 'next' ? { session: next, status } : null}
          live={live}
          active={route.active}
          activeHref={route.href}
          user={user}
          onSignIn={signIn}
          onSignOut={signOut}
          returnFocusRef={openerRef}
          onPulse={setMenuPulse}
        />
        {/* The bar rises once you scroll, or is there from the top where its Menu is the way
            into the menu; it steps away while the menu is open: the header's × closes it */}
        <TabBar
          active={route.active}
          activeHref={route.href}
          shown={(scrolled || menuInBar) && !menuOpen}
          surface={surfaceBelow}
          user={user}
          live={live}
          textOnly={params.get('bar') === 'text'}
          menuOpen={menuOpen}
          onToggleMenu={toggleMenu}
          menuRef={barMenuRef}
          trayDesign={trayDesign ?? TRAY_DESIGN}
        />
      </NavContentProvider>
    </MarkSetContext.Provider>
  );
}
