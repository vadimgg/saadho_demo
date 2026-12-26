import { TrayInk } from '#nav/tabbar/TrayInk.jsx';
import { TrayFan } from './TrayFan.jsx';
import { TrayGrow } from './TrayGrow.jsx';
import { TrayMala } from './TrayMala.jsx';
import { TrayRipple } from './TrayRipple.jsx';
import { TrayRise } from './TrayRise.jsx';
import { TraySwell } from './TraySwell.jsx';
import { TrayTide } from './TrayTide.jsx';

/*
  The designs of a shortcut's card of pages (the bar's Programs, Teachings: a section with
  pages), by name. The site's is ink (src/nav/tabbar), put on <html data-tray>; the study pages try
  the others (?tray=, the switcher's "Bar card").

  Each is one unit (Name.jsx, its CSS, its own hooks), drawing the shared content (TabTray) in
  its own way. TabBar renders the chosen one right after each section's tab, so Tab moves from
  the tab into its pages, and gives each the same props:
    ref, id, section, current, open, tabRef, onNavigate   as TabTray takes them
    drawing   the tab's own drawing (TabIcon), for a design that heads the card with it
    onClose   closes the card (useTabTray), for a design with its own way to close it
    from      while switching straight from another tab's card: that card (a ref), for a
              design that reshapes one card into the next; otherwise null
    to        on the card just replaced by another tab's (it is closing): the one now open (a ref);
              otherwise null
    here      its tab is the section you're in (the tab on the coin)
  A design that makes the bar itself its paper while open declares it (TrayX.joinsBar = true):
  the bar then keeps its light tone, as paper, over a dark section too.
  What lies behind the card while it is open (the bar's veil) and how the bar itself answers
  follow <html data-tray> in the bar's own CSS (tabbar.css).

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
export const TRAY_DESIGNS = {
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
