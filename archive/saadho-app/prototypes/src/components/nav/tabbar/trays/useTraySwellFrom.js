import { useLayoutEffect } from 'react';

const WAS = ['--swell-was-t', '--swell-was-r', '--swell-was-b', '--swell-was-l', '--swell-was-nl', '--swell-was-nr'];

/**
 * swell's card, opened straight from another tab's card (from: that card, a ref; else null),
 * starts as that card's swell rather than out of its own tab, so one swell moves along the bar
 * to the other tab and reshapes there. Before paint, it reads where that card's shape has got to
 * (its card's edges and its neck's sides: tray-swell.css keeps them as lengths, --swell-t, -r,
 * -b, -l, -nl, -nr, insets from that card's own edges) and holds them as insets from this card's
 * edges (--swell-was-*), which tray-swell.css reshapes from in place of its own tab's neck;
 * without one it lets them go, and it swells out of its own tab.
 *
 * The shape is the one that card shows now, so a card switched to and away again before it had
 * settled hands on the shape it had reached.
 */
export function useTraySwellFrom(trayRef, from) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    const was = from?.current;
    if (!was) {
      for (const v of WAS) tray.style.removeProperty(v);
      return;
    }
    const a = was.getBoundingClientRect();
    const b = tray.getBoundingClientRect();
    const shape = getComputedStyle(was);
    const inset = (v) => parseFloat(shape.getPropertyValue(v)) || 0;
    // Each edge where it lies on the screen, then from this card's edges
    const values = [
      a.top + inset('--swell-t') - b.top,
      b.right - (a.right - inset('--swell-r')),
      b.bottom - (a.bottom - inset('--swell-b')),
      a.left + inset('--swell-l') - b.left,
      a.left + inset('--swell-nl') - b.left,
      b.right - (a.right - inset('--swell-nr')),
    ];
    WAS.forEach((v, i) => tray.style.setProperty(v, `${values[i]}px`));
  }, [trayRef, from]);
}
