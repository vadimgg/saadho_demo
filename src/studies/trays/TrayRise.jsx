import { WaveIcon } from '#nav/WaveIcon.jsx';
import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { useTrayRiseDrag } from './useTrayRiseDrag.js';
import './tray-rise.css';

/**
 * rise: a paper sheet along the screen's foot, as tall as its pages, rises from behind the
 * bar as the bar sinks away (the client's own direction; White Cube's bottom nav, where the
 * bar is the sheet's edge). Once it is nearly up, the tab's own drawing fades in as the
 * sheet's head, the section's name beside it and the Menu's brushed × at its end; once the
 * head has settled, the pages arrive one by one, top to bottom (tray-rise.css).
 * Closing mirrors opening (Toteme): the words go first, then the sheet sinks back behind
 * the bar as the bar comes back. The × closes it, and so does pulling its head down
 * (useTrayRiseDrag). The props are TabTray's (trays/trays.js).
 */
export function TrayRise({ drawing, onClose, ...props }) {
  const { ref, open, tabRef, section } = props;
  useTrayRiseDrag(ref, onClose, open);

  // Its own way to close: focus goes back to the tab it came from, as Esc does (useTabTray)
  const close = () => {
    if (ref.current?.contains(document.activeElement)) tabRef.current?.focus();
    onClose();
  };

  return (
    <TabTray
      {...props}
      design="rise"
      icon={drawing}
      aside={
        <button type="button" className="tray-rise__close" aria-label={`Close ${section.label}`} onClick={close}>
          <WaveIcon open className="tray-rise__x" />
        </button>
      }
    />
  );
}
