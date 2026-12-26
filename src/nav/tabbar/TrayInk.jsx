import { TabTray } from './TabTray.jsx';
import './tray-ink.css';

/**
 * ink: one wide brush stroke paints the card in from the bar upward, the client's own stroke
 * (assets/icons/tabbar/stroke.svg) as its leading edge with a touch of clay riding it; its lines are written
 * in gold as the wash passes them, from the foot up, and settle to their ink, the section's
 * name last, then the dot by the page you're on. Closing, the lines fade and the wash withdraws
 * down into the bar (tray-ink.css). Its layers are the card's own (the clay stroke, the
 * shadow), so it adds none. The props are TabTray's (trayDesign.js).
 */
export function TrayInk(props) {
  return <TabTray {...props} design="ink" />;
}
