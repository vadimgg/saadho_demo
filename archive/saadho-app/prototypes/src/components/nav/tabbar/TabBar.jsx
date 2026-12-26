import { Fragment, useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { afterAnimations } from '../../../lib/motion.js';
import { replay } from '../../../lib/replay.js';
import { WaveIcon } from '../WaveIcon.jsx';
import { TAB_ICONS } from './tabIcons.js';
import { useNavContent } from '../navContent.js';
import { TRAY_DESIGN } from './barLook.js';
import { TRAY_DESIGNS } from './trays/trays.js';
import { useTabTray } from './useTabTray.js';
import './tabbar.css';
import './tabbar-brush.css';

/** One of the bar's icons, drawn with the logo's brush (tabIcons.js). Without a drawing
 *  (an unknown name in the content), an empty place of the same size keeps the labels in line.
 *  Its name goes on it too (data-icon), so a look of the bar can paint its own drawing of it. */
function TabIcon({ name }) {
  if (!TAB_ICONS[name]) return <span className="tab-icon" aria-hidden="true" />;
  return (
    <svg
      className="tab-icon"
      data-icon={name}
      viewBox="0 0 28 28"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations/menu/icons
      dangerouslySetInnerHTML={{ __html: TAB_ICONS[name] }}
    />
  );
}

/** A tab's words (ending in "…" if they're too long for their place: tabbar.css) */
const TabLabel = ({ children }) => (
  <span>
    <span className="tabbar__label">{children}</span>
  </span>
);

/**
 * Releasing a tab (tap, click, Enter): it springs back past its size, a fine ring spreads
 * from its icon, and the icon plays its motion (tabbar.css, as designed in
 * saadho-animations/menu). Hover and press are CSS only; this plays the release (replay
 * tidies the flags away once played, so the next release plays again).
 */
function release(e) {
  const tab = e.currentTarget;
  replay(tab, 'press');
  replay(tab.querySelector('.tab-icon:not(.wave-icon)'), 'play'); // Menu's waves have their own motion
}

/**
 * Phone bottom bar: the content's shortcuts (four: Home · Satsang · Programs · Teachings),
 * then Menu, sharing the width equally. A shortcut is a section or a page. One may change
 * with the person: it shows its `before`, if it has one, until the signed-in person has that
 * milestone (user.milestones), then its own; a signed-out visitor sees `before`. All of it is
 * in the navigation content (navContent.js tabBar), which is also what the current page
 * (active, a section's key; activeHref, its own address) is matched against.
 * It rises when the app shows it (shown: once you scroll, or from the top of the page where
 * its Menu is the only way into the menu). Glass like the header:
 * smoky over dark sections, milky over the cream page.
 * It steps away while the menu is open (the header's × closes the menu), and keeps
 * its look as it goes, so nothing flips mid-slide. menuRef: attached to Menu, so the app can
 * return focus to it as the menu closes when the header has no ☰ to return to.
 *
 * The icons are drawn with the logo's brush, as designed in saadho-animations/menu:
 * the home, the sun rising over the water, the lotus, the open book whose edge is the logo's
 * wave with the drop as its flame, the joined palms, and the mark's two waves for Menu. The current page's icon is in clay, a touch heavier, and plays once (the sun rises,
 * the book opens, the lotus opens) the first time the bar rises on a page.
 * Pressing, as designed there too: hover leaves a trace of ink in the icon, a press
 * squashes it as the ink soaks in, and releasing springs it back, plays it and spreads a
 * ring from it. The tab of the page you're on is selected: its icon filled, its label
 * resting on the logo's wave.
 *
 * A shortcut to a section with pages (Programs, Teachings: the content's `panel`) opens them in
 * a card above the bar (TabTray, drawn by one of trays/trays.js: trayDesign, from
 * <html data-tray>), rather than going straight to the section; the card leads to the section's
 * own page too, and marks the page you're on (activeHref) as the header's panels do.
 * While it's open the page rests under a veil (a tap on it closes the card), the tab is in clay
 * and the other places step back (useTabTray: one card at a time, and what closes it). The bar
 * names the design on itself (data-tray), so the veil and the bar answer each in its own way.
 *
 * Live: from 7:30 AM IST on Sunday, the live section's tab (Satsang) reads "Live" in clay and
 *      leads to the Live Satsang page. Colour and a word, nothing blinking.
 * textOnly: words only, the current one in clay on a fine line (as in the header).
 *
 * The bar's painted look (tabbar-brush.css) paints its own drawings over the icons, by name
 * (data-icon).
 *
 * Archive: with an odd number of places, the middle one (Programs, today) is marked
 * `tabbar__item--centre`, whatever it is. Only the archived looks ring, orb, arch, rise and
 * island (archive/nav/tabbar-looks.css) set it apart; the live look ignores it.
 */
export function TabBar({
  active,
  activeHref,
  shown,
  surface = 'light',
  user,
  live,
  textOnly,
  menuOpen,
  onToggleMenu,
  menuRef,
  trayDesign = TRAY_DESIGN,
}) {
  const nav = useNavContent();
  const design = Object.hasOwn(TRAY_DESIGNS, trayDesign) ? trayDesign : TRAY_DESIGN;
  const Tray = TRAY_DESIGNS[design];

  // The current page's icon plays once, as the bar first rises on this page; done once
  // its play has ended (tabbar.css), so it never replays
  const bar = useRef(null);
  const [greeting, setGreeting] = useState('waiting');
  if (shown && greeting === 'waiting') setGreeting('playing');
  useEffect(() => {
    if (greeting !== 'playing') return;
    let live = true;
    afterAnimations(bar.current).then(() => live && setGreeting('done'));
    return () => {
      live = false;
    };
  }, [greeting]);

  // The card of pages open over the bar, if any. A design that makes the bar its own paper
  // (joinsBar) keeps it so while its card is open and until it has gone, so the paper sinks back
  // into paper; the bar wears its light tone then, whatever passes beneath
  const trays = useTabTray(shown);
  const joined = Boolean(Tray.joinsBar) && (trays.openKey !== null || trays.leavingKey !== null);

  const cls = cx(
    'tabbar',
    shown && 'is-shown',
    surface === 'dark' && !joined && 'tabbar--dark',
    textOnly && 'tabbar--text',
    greeting === 'playing' && 'is-greeting',
    trays.openKey !== null && 'is-tray-open',
    joined && 'is-joined',
  );

  // The middle of the places (the shortcuts, then Menu), if there is one
  const places = nav.tabBar.length + 1;
  const centre = places % 2 ? (places - 1) / 2 : -1;

  return (
    <nav ref={bar} className={cls} data-tray={design} aria-label="Quick links" inert={!shown}>
      {/* Under the bar, over the page, while a card is open: a tap beside the card closes it */}
      <div className={cx('tabbar__veil', trays.openKey !== null && 'is-shown')} aria-hidden="true" onClick={trays.close} />

      {/* The shortcuts, from the navigation content (navContent.js tabBar) */}
      {nav.tabBar.map((entry, i) => {
        // Until the person has the milestone, the shortcut shows its `before`
        const t = entry.before && !user?.milestones?.includes(entry.before.milestone) ? entry.before : entry;
        const isLive = live && nav.live?.section === t.key;
        const itemCls = cx('tabbar__item', 't-label', i === centre && 'tabbar__item--centre', isLive && 'is-live');
        const current = active === t.key ? 'page' : undefined;
        const face = (
          <>
            {!textOnly && <TabIcon name={t.icon} />}
            <TabLabel>{isLive ? nav.live.label : t.label}</TabLabel>
          </>
        );
        // A section with pages opens them above the bar (live, it leads straight to the live page).
        // Its card follows it, so Tab moves from the tab into its pages
        if (t.panel && !isLive) {
          const { tab, tray } = trays.refsOf(t.key);
          const open = trays.openKey === t.key;
          // Opened straight from another tab's card: that card; replaced by one: the card now open.
          // For a design that reshapes one card into the next
          const from = open && trays.previousKey ? trays.refsOf(trays.previousKey).tray : null;
          const to = !open && trays.previousKey === t.key && trays.openKey ? trays.refsOf(trays.openKey).tray : null;
          return (
            <Fragment key={entry.key}>
              <button
                ref={tab}
                className={cx(itemCls, 'tabbar__item--pages')}
                aria-current={current}
                aria-expanded={open}
                aria-controls={`tray-${t.key}`}
                onClick={(e) => {
                  release(e);
                  trays.toggle(t.key);
                }}
              >
                {face}
              </button>
              <Tray
                ref={tray}
                id={`tray-${t.key}`}
                section={t.panel}
                current={activeHref}
                open={open}
                tabRef={tab}
                from={from}
                to={to}
                here={current === 'page'}
                drawing={<TabIcon name={t.icon} />}
                onClose={trays.close}
                onNavigate={trays.close}
              />
            </Fragment>
          );
        }
        return (
          <a
            key={entry.key}
            className={itemCls}
            href={isLive ? nav.live.href : t.href}
            aria-current={current}
            aria-label={isLive ? `${t.label}: live now` : undefined}
            onClick={(e) => {
              release(e);
              trays.close();
            }}
          >
            {face}
          </a>
        );
      })}

      <button
        ref={menuRef}
        className={cx('tabbar__item', 't-label', centre === places - 1 && 'tabbar__item--centre')}
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={(e) => {
          release(e);
          trays.close();
          onToggleMenu(e);
        }}
      >
        {!textOnly && <WaveIcon className="tab-icon" />}
        <TabLabel>Menu</TabLabel>
      </button>
    </nav>
  );
}
