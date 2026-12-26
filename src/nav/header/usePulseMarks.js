import { useLayoutEffect, useState } from 'react';

/**
 * Donate's pulse in the phone menu passes beneath the header (useMenuSteps, menu.css):
 * a ripple of clay, then one of the paper. The header's marks are clay, so each has a
 * cream twin (PulseEcho) shown only where the clay band is: this places the two circles
 * in each mark's own box and hands over the pulse's pace, so the twin's circles widen
 * exactly as the menu's do.
 *
 * pulse: useMenuSteps' pulse ({ x, y, r, pace, clayAt, paperAt, edge }), or null.
 * marks: { name: ref } of the marks (measured where they are on screen).
 * Returns { name: style for that mark's PulseEcho }, or null when there's no pulse.
 * Measured before the paint, so the twins start with the ripples.
 */
export function usePulseMarks(pulse, marks) {
  const [styles, setStyles] = useState(null);
  useLayoutEffect(() => {
    if (!pulse) return setStyles(null);
    const shared = {
      '--echo-pace': `${pulse.pace.ms}ms cubic-bezier(${pulse.pace.curve.join(', ')})`,
      '--echo-clay-at': `${pulse.clayAt}ms`,
      '--echo-paper-at': `${pulse.paperAt}ms`,
      '--echo-edge': `${pulse.edge}px`,
      '--pr': `${pulse.r}px`,
    };
    const next = {};
    for (const [name, ref] of Object.entries(marks)) {
      const box = ref.current?.getBoundingClientRect();
      if (box) next[name] = { ...shared, '--px': `${pulse.x - box.left}px`, '--py': `${pulse.y - box.top}px` };
    }
    setStyles(next);
    // marks are refs (stable); only a new pulse places them again
  }, [pulse]);
  return styles;
}
