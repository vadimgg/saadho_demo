import { TrayInk } from '#nav/tabbar/TrayInk.jsx';
import { showTrayDesign } from '#nav/tabbar/trayDesign.js';
import { TrayFan } from './TrayFan.jsx';
import { TrayGrow } from './TrayGrow.jsx';
import { TrayMala } from './TrayMala.jsx';
import { TrayRipple } from './TrayRipple.jsx';
import { TrayRise } from './TrayRise.jsx';
import { TraySwell } from './TraySwell.jsx';
import { TrayTide } from './TrayTide.jsx';
import './bar-answers.css';

/*
  The designs of a shortcut's card of pages (the bar's Programs, Teachings: a section with pages) on
  the study pages, by name (?tray=, "Bar card" in the page's menu). The site's is ink; it and what every
  design is given are in src/nav/tabbar/trayDesign.js. Each is one unit (Name.jsx, its CSS, its own
  hooks), and how the bar answers it is in bar-answers.css.

  To pick one: move its files to src/nav/tabbar, with its part of bar-answers.css, and name it in
  trayDesign.js.

    ripple  the menu's ripple, in miniature: a circle of paper out of the tab, a clay rim at its
            edge, lines rising from the foot
    rise    a sheet as tall as its pages rises from behind the bar as the bar sinks away; the
            tab's drawing heads it, then its pages arrive one by one (the client's direction)
    grow    the tab itself becomes the card: a paper pill behind it stretches up into the card
            (iOS menus, Material's container transform, Liquid Glass, Family's trays)
    ink     one wide brush stroke paints the card in from the bar upward, its pages written in
            gold settling to ink (Ghost of Tsushima, Hermès, Ōkami, Journey): the site's
    fan     the pages fan out from the tab and settle into the column (Ghost of Tsushima's
            stances, Zelda's ability wheel), toned right down
  Layouts where the bar itself becomes the submenu:
    tide    the bar grows: its glass thickens to paper and its top edge rises to hold the pages,
            the tab row its foot (White Cube's bottom nav, sheets docked to the bar)
    swell   the bar swells up above its tab into a panel, one paper shape with soft shoulders,
            the coin seated in its neck (iOS 26: a glass button morphing into its menu)
    mala    the coin becomes the meru bead: a brush thread rises from it, each page a bead with
            its name, each group a larger marker bead; the other tabs settle into a band
*/
const TRAY_DESIGNS = {
  ripple: TrayRipple,
  rise: TrayRise,
  grow: TrayGrow,
  ink: TrayInk,
  fan: TrayFan,
  tide: TrayTide,
  swell: TraySwell,
  mala: TrayMala,
};

export const TRAYS = Object.keys(TRAY_DESIGNS);

/** Shows one of them in the bar, from now on. */
export const showTray = (name) => showTrayDesign({ name, Tray: TRAY_DESIGNS[name] });
