import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { useTraySwellFrom } from './useTraySwellFrom.js';
import './tray-swell.css';

/**
 * swell: the bar swells up above its tab into the card. While it is open the bar is paper
 * (joinsBar), and above the pressed tab its top edge rises through a neck, soft shoulders
 * curving in where it leaves the bar and where it meets the card, into the card of pages: one
 * paper, one shadow (tray-swell.css). The current tab's coin sits in the neck.
 *
 * The shape is a layer of its own (the paper's pieces, cut from one sheet, under one shadow),
 * which says whether it is reshaping from another tab's swell (data-switch: from) or giving way
 * to one (to). Switching straight from another tab's card (from), it starts as that card's
 * swell, measured before paint (useTraySwellFrom). The props are TabTray's (trays/trays.js).
 */
export function TraySwell({ from, to, ...props }) {
  useTraySwellFrom(props.ref, from);
  const shape = (
    <span className="tray-swell" data-switch={from ? 'from' : to ? 'to' : undefined} aria-hidden="true">
      <span className="tray-swell__neck" />
      <span className="tray-swell__shoulders tray-swell__shoulders--bar" />
      <span className="tray-swell__shoulders tray-swell__shoulders--card" />
      <span className="tray-swell__panel" />
    </span>
  );
  return <TabTray {...props} design="swell" layers={shape} />;
}

// The bar becomes this design's paper while it is open (trays.js)
TraySwell.joinsBar = true;
