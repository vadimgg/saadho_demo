import { useLayoutEffect } from 'react';

const VARS = ['--grow-from-t', '--grow-from-r', '--grow-from-b', '--grow-from-l', '--grow-from-round'];

/**
 * grow's card, opened straight from another tab's card (from: that card, a ref; else null),
 * starts as that card rather than as a pill at its tab, so one paper reshapes into the next
 * (Family's trays). Before paint, it measures that card's shape as insets from this card's own
 * edges, with its corners (--grow-from-t, -r, -b, -l, -round), which tray-grow.css grows from in
 * place of the tab's box; without one it lets them go, and the card grows from its tab.
 *
 * The shape is the one that card shows now: its shadow's box keeps to it (tray-grow.css), so a
 * card switched to and away again before it had settled hands on the shape it had reached.
 */
export function useTrayGrowFrom(trayRef, from) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    const was = from?.current;
    if (!was) {
      for (const v of VARS) tray.style.removeProperty(v);
      return;
    }
    const a = was.getBoundingClientRect();
    const b = tray.getBoundingClientRect();
    const shape = getComputedStyle(was, '::after');
    const inset = (side) => parseFloat(shape[side]) || 0;
    const values = [
      a.top + inset('top') - b.top,
      b.right - (a.right - inset('right')),
      b.bottom - (a.bottom - inset('bottom')),
      a.left + inset('left') - b.left,
      parseFloat(shape.borderTopLeftRadius) || 0,
    ];
    VARS.forEach((v, i) => tray.style.setProperty(v, `${values[i]}px`));
  }, [trayRef, from]);
}
