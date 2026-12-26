import { useRef, useState } from 'react';
import { initialPerson } from '../../lib/person.js';
import { formatDay, formatSatsangTime } from '../../lib/satsang.js';

const PANEL_IDS = { join: 'satsang-join-panel', ask: 'satsang-ask-panel' };

/** Both launch sites open the same sheets and share a single contact draft. */
export function useSatsangPanels(next, status) {
  const join = useRef(null);
  const ask = useRef(null);
  const [person, setPerson] = useState(initialPerson);
  const [visible, setVisible] = useState(null);

  const launch = { join, ask, visible, status };
  const hero = usePanelLaunchers('hero', launch);
  const closing = usePanelLaunchers('closing', launch);
  const when = [`${formatDay(next.start)}, ${formatSatsangTime(next.start)}`, next.language].filter(Boolean).join(' · ');
  const shared = { person, setPerson };
  const onVisibilityChange = (panel) => (anchor) => setVisible(anchor && { panel, site: anchor.site });

  return {
    hero, closing,
    join: { ...shared, id: PANEL_IDS.join, controllerRef: join, when, onVisibilityChange: onVisibilityChange('join') },
    ask: { ...shared, id: PANEL_IDS.ask, controllerRef: ask, onVisibilityChange: onVisibilityChange('ask') },
  };
}

function usePanelLaunchers(site, { join, ask, visible, status }) {
  const column = useRef(null);
  const label = useRef(null);
  const line = useRef(null);
  const active = visible?.site === site ? visible.panel : undefined;

  function trigger(panel, controller, isLive = false) {
    return {
      'data-unfold-trigger': panel,
      'aria-haspopup': isLive ? undefined : 'dialog',
      'aria-controls': isLive ? undefined : PANEL_IDS[panel],
      'aria-expanded': isLive ? undefined : active === panel,
      onClick: (event) => {
        if (isLive) {
          window.location.hash = '#/satsang/live';
          return;
        }
        controller.current.open({
          site,
          button: event.currentTarget,
          column: column.current,
          label: label.current,
          line: line.current,
          touch: event.nativeEvent.pointerType === 'touch',
        });
      },
    };
  }

  return {
    active, column,
    joinTrigger: trigger('join', join, status !== 'upcoming'),
    askTrigger: { ...trigger('ask', ask), labelRef: label, lineRef: line },
  };
}
