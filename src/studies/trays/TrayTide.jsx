import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { useTrayRiseDrag } from './useTrayRiseDrag.js';
import './tray-tide.css';

/**
 * tide: the bar grows to hold its pages. While its card is open the bar's glass is solid paper
 * (tabbar-brush.css), and that paper carries on upward: a sheet across the screen standing on the
 * bar's top edge, square at its foot and seamless with it, its tab row now the sheet's foot and
 * the current tab's coin seated where the two meet (White Cube's bottom nav, where the bar is the
 * lip of a sheet; Google Maps' sheets docked to the bottom bar; Dynamic Island, the compact thing
 * enlarged where it stands; Apple's HIG: the tabs stay in view, so you always know where you are).
 * Its top edge rises out of the bar's as the logo's waves rise, the client's brush stroke leading
 * it, and its pages are written in as the edge passes them, from the foot up; closing, they fade
 * and the edge sinks back into the bar (tray-tide.css). Pulling its top line down closes it too
 * (useTrayRiseDrag, rise's pull). The props are TabTray's (trays/trays.js).
 */
export function TrayTide(props) {
  const { ref, open, onClose } = props;
  useTrayRiseDrag(ref, onClose, open);
  return <TabTray {...props} design="tide" />;
}

// The bar becomes this design's paper while it is open (trays.js)
TrayTide.joinsBar = true;
