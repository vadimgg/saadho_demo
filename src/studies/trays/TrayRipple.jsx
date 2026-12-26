import { TabTray } from '#nav/tabbar/TabTray.jsx';
import './tray-ripple.css';

/**
 * ripple: the card opens as the menu's ripple does from Menu, in miniature. A circle of paper
 * spreads out of the tab you pressed and fills the card, its fine clay edge travelling through
 * it; the lines rise in as it passes them, from the foot up. Closing, they fade and the ripple
 * drains back into the tab (tray-ripple.css). The props are TabTray's (trays/trays.js).
 */
export function TrayRipple(props) {
  return <TabTray {...props} design="ripple" />;
}
