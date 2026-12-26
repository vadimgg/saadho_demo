import { useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { afterAnimations } from '../../../lib/motion.js';
import { replay } from '../../../lib/replay.js';
import { WaveIcon } from '../WaveIcon.jsx';
import { TAB_ICONS } from './tabIcons.js';
import { BRUSH_ENSO, BRUSH_ICONS, BRUSH_MENU, BRUSH_STROKE, BRUSH_VIEWBOX } from './brushIcons.js';
import { useTabbarLook } from './useTabbarLook.js';
import { useNavContent } from '../navContent.js';
import './tabbar.css';
import './tabbar-looks.css';
import './tabbar-brush.css';

/** One of the bar's icons, drawn with the logo's brush (tabIcons.js). Without a drawing
 *  (an unknown name in the content), an empty place of the same size keeps the labels in line. */
function TabIcon({ name }) {
  if (!TAB_ICONS[name]) return <span className="tab-icon" aria-hidden="true" />;
  return (
    <svg
      className="tab-icon"
      viewBox="0 0 28 28"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations/menu/icons
      dangerouslySetInnerHTML={{ __html: TAB_ICONS[name] }}
    />
  );
}

/** One of the client's brush icons (brushIcons.js), for the brush looks: the paint in
 *  currentColor, its lighter streaks in --brush-sheen (tabbar-brush.css) */
const BrushIcon = ({ markup }) => (
  <svg
    className="tab-icon tab-icon--brush"
    viewBox={BRUSH_VIEWBOX}
    aria-hidden="true"
    focusable="false"
    // Our own drawings, traced from the client's paintings (scripts/trace-nav-icons.py)
    dangerouslySetInnerHTML={{ __html: markup }}
  />
);

/** The brush looks' enso and the stroke under the current tab's name, drawn once for the
 *  bar, for every tab to use (BrushMark) */
const BrushDefs = () => (
  <svg className="tabbar__brushes" aria-hidden="true" focusable="false">
    <symbol id="tabbar-enso" viewBox={BRUSH_ENSO.viewBox} dangerouslySetInnerHTML={{ __html: BRUSH_ENSO.markup }} />
    <symbol
      id="tabbar-stroke"
      viewBox={BRUSH_STROKE.viewBox}
      preserveAspectRatio="none"
      dangerouslySetInnerHTML={{ __html: BRUSH_STROKE.markup }}
    />
  </svg>
);

/** The enso round a tab, and the brush stroke under its name: each tab has its own, seen
 *  while it is current (tabbar-brush.css), so one can fade as the next is brushed on */
const BrushMark = ({ name }) => (
  <svg className={`tab-${name}`} aria-hidden="true" focusable="false">
    <use href={`#tabbar-${name}`} width="100%" height="100%" />
  </svg>
);

/** A tab's words (ending in "…" if they're too long for their place: tabbar.css); in the
 *  brush looks, resting on a brush stroke once the tab is current */
const TabLabel = ({ children, brush }) => (
  <span>
    <span className="tabbar__label">{children}</span>
    {brush && <BrushMark name="stroke" />}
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
 * Phone bottom bar: the content's shortcuts (four: Home · Satsang · Programs · Teachings,
 * or Namo Abhyas in its place), then Menu, sharing the width equally. A shortcut is a
 * section or a page; one may change with the person: it shows its `before` (Namo Abhyas)
 * until the signed-in person has that milestone (user.milestones), then its own words
 * (Teachings). A signed-out visitor sees `before`. All of it is in the navigation content
 * (navContent.js tabBar), which is also what the current page (active, a key) is matched against.
 * Hidden at the top of the page; rises once you scroll. Glass like the header:
 * smoky over dark sections, milky over the cream page.
 * It steps away while the menu is open (the header's × closes the menu), and keeps
 * its look as it goes, so nothing flips mid-slide.
 *
 * The icons are drawn with the logo's brush, as designed in saadho-animations/menu:
 * the home, the sun rising over the water, the lotus, the open book whose edge is the logo's
 * wave with the drop as its flame, Namo Abhyas's own drawing, and the mark's two waves for
 * Menu. The current page's icon is in clay, a touch heavier, and plays once (the sun rises,
 * the book opens, the lotus opens) the first time the bar rises on a page.
 * Pressing, as designed there too: hover leaves a trace of ink in the icon, a press
 * squashes it as the ink soaks in, and releasing springs it back, plays it and spreads a
 * ring from it. The tab of the page you're on is selected: its icon filled, its label
 * resting on the logo's wave (each tab simply opens its page).
 *
 * Live: from 7:30 AM IST on Sunday, the live section's tab (Satsang) reads "Live" in clay and
 *      leads to the Live Satsang page. Colour and a word, nothing blinking.
 * textOnly: words only, the current one in clay on a fine line (as in the header).
 *
 * Prototype: in the brush looks under study (?tabbar=brush-teal, brush-cream, brush-rust:
 * tabbar-brush.css), the icons are the client's, brushed (brushIcons.js), Menu's too, and the
 * current tab is circled by an enso, brushed on as it becomes current, its name resting on a
 * brush stroke. The look is read from <html> (useTabbarLook), where the study page puts it.
 *
 * The bar's centre: with an odd number of places, the middle one (Programs, today) is marked
 * `tabbar__item--centre`, whatever it is, so a look can set it apart. Prototype: the looks
 * under study (tabbar-looks.css, chosen on <html data-tabbar>) are the only ones that do.
 */
export function TabBar({ active, shown, surface = 'light', user, live, textOnly, menuOpen, onToggleMenu }) {
  const nav = useNavContent();
  const look = useTabbarLook();
  const brush = !textOnly && Boolean(look?.startsWith('brush-'));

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

  const cls = cx(
    'tabbar',
    shown && 'is-shown',
    surface === 'dark' && 'tabbar--dark',
    textOnly && 'tabbar--text',
    brush && 'tabbar--brush',
    greeting === 'playing' && 'is-greeting',
  );

  // The middle of the places (the shortcuts, then Menu), if there is one
  const places = nav.tabBar.length + 1;
  const centre = places % 2 ? (places - 1) / 2 : -1;

  return (
    <nav ref={bar} className={cls} aria-label="Quick links" inert={!shown}>
      {brush && <BrushDefs />}
      {/* The shortcuts, from the navigation content (navContent.js tabBar) */}
      {nav.tabBar.map((entry, i) => {
        // Until the person has the milestone, the shortcut shows its `before`
        const t = entry.before && !user?.milestones?.includes(entry.before.milestone) ? entry.before : entry;
        const isLive = live && nav.live?.section === t.key;
        return (
          <a
            key={entry.key}
            className={cx('tabbar__item', 't-label', i === centre && 'tabbar__item--centre', isLive && 'is-live')}
            href={isLive ? nav.live.href : t.href}
            aria-current={active === t.key ? 'page' : undefined}
            aria-label={isLive ? `${t.label}: live now` : undefined}
            onClick={release}
          >
            {brush && BRUSH_ICONS[t.icon] ? <BrushIcon markup={BRUSH_ICONS[t.icon]} /> : !textOnly && <TabIcon name={t.icon} />}
            {/* Drawn afresh as the bar first rises, so it is brushed on where it can be seen */}
            {brush && <BrushMark key={greeting === 'waiting' ? 'hidden' : 'risen'} name="enso" />}
            <TabLabel brush={brush}>{isLive ? nav.live.label : t.label}</TabLabel>
          </a>
        );
      })}

      <button
        className={cx('tabbar__item', 't-label', centre === places - 1 && 'tabbar__item--centre')}
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={(e) => {
          release(e);
          onToggleMenu(e);
        }}
      >
        {brush ? <BrushIcon markup={BRUSH_MENU} /> : !textOnly && <WaveIcon className="tab-icon" />}
        <TabLabel>Menu</TabLabel>
      </button>
    </nav>
  );
}
