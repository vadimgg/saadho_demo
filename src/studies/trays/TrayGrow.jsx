import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { useTrayGrowFrom } from './useTrayGrowFrom.js';
import './tray-grow.css';

/**
 * grow: the tab itself becomes the card. A paper pill forms behind the tab you pressed and
 * stretches up into the card, thickening as it rises out of the bar; its lines come into focus
 * once it has settled. Closing, they fade and it gathers back into the tab (tray-grow.css).
 *
 * Switching straight from another tab's card (from), it starts as that card, measured before
 * paint (useTrayGrowFrom), and reshapes into its own; the card it replaces (to) gives way at
 * once. The paper is its own layer (the sheet), which says which of the two it is doing
 * (data-switch), for the card and its lines to follow. The props are TabTray's (trays/trays.js).
 */
export function TrayGrow({ from, to, ...props }) {
  useTrayGrowFrom(props.ref, from);
  const sheet = <span className="tray-grow__sheet" data-switch={from ? 'from' : to ? 'to' : undefined} aria-hidden="true" />;
  return <TabTray {...props} design="grow" layers={sheet} />;
}
