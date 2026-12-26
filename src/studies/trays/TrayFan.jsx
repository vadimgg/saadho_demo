import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { useTrayFan } from './useTrayFan.js';
import './tray-fan.css';

/**
 * fan: the card's lines fan out from the tab and settle into the column, as a quick-select
 * wheel opens into a list (Ghost of Tsushima's stance wheel, Zelda's ability wheel, Sky's
 * emote ring), toned right down. The paper grows out of the tab, as iOS menus grow out of what
 * you pressed; its lines, gathered toward the tab and turned about it, swing up into place one
 * after another, nearest first. Closing, they fold back toward the tab and the card gathers
 * into it; replaced by another tab's card, it gives way at once (tray-fan.css; each line's
 * pivot and the card's leaving: useTrayFan). The props are TabTray's (trays/trays.js).
 */
export function TrayFan(props) {
  useTrayFan(props.ref, props.tabRef, props.section, Boolean(props.to));
  return <TabTray {...props} design="fan" />;
}
