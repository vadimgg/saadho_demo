import { useSyncExternalStore } from 'react';
import { TrayInk } from './TrayInk.jsx';

/*
  The design of the card a shortcut's pages open in, above the bar: one component (Tray), drawing
  the shared content (TabTray) in its own way, and its name, which the bar carries (data-tray). The
  site's is ink. A study page shows another in its place, live (src/studies/trays/trays.js).

  TabBar draws the design's Tray right after each section's place, so Tab moves from the place into
  its pages, and gives each the same props:
    ref, id, section, current, open, tabRef, onNavigate   as TabTray takes them
  and, for designs that ask for more than ink does:
    drawing   the place's own drawing (BarIcon), to head the card with
    onClose   closes the card (useTabTray), for a design with its own way to close it
    from      while switching straight from another place's card: that card (a ref), to reshape one
              into the next; otherwise null
    to        on the card just replaced by another's (it is closing): the one now open; otherwise null
    onCoin    its place is the bar's middle one, on the coin (whichever page you're on)
  A design whose paper the bar becomes while it is open says so (Tray.joinsBar = true): the bar then
  keeps its light tone, over a dark section too.
*/

/** The site's own. */
export const SITE_TRAY = { name: 'ink', Tray: TrayInk };

let design = SITE_TRAY;
const listeners = new Set();
const follow = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const current = () => design;

/** The design on show: { name, Tray }. */
export const useTrayDesign = () => useSyncExternalStore(follow, current, current);

/** Shows another design in its place (the study pages). */
export function showTrayDesign(next) {
  if (next.name === design.name) return;
  design = next;
  listeners.forEach((l) => l());
}
