import { useLayoutEffect } from 'react';

/**
 * Keeps a bar's card of pages (TabTray) over its tab. It measures the tab's centre (--tab-x,
 * across the bar) and the card's width (--tray-w), and the CSS sets the card there, kept
 * inside the screen's gutters (tab-tray.css). Then it measures the card where it now stands,
 * for its ripple to spread out of the tab: the ripple's centre (--rip-x, --rip-y: the tab's
 * centre, below the card), the radius at which it first touches the card's foot (--rip-from),
 * and the radius that covers the card (--rip-to). And, for a design that grows the card out of
 * its tab or pivots its lines about it, the tab's box in the card's own coordinates, as insets
 * from the card's edges (--tab-t, --tab-r, --tab-b, --tab-l: the tab lies below the card, so
 * its top inset passes the card's height and its bottom one is negative), and the card's own
 * height (--tray-h).
 *
 * Measured as it mounts and whenever the card, its tab or the window changes size (the layout
 * switching, the fonts arriving, an editor's longer page name), so the card, closed, always
 * stands ready to open out of its tab.
 */
export function useTrayPlace(trayRef, tabRef) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    const tab = tabRef.current;
    if (!tray || !tab) return;
    const place = () => {
      // Without a bar to stand in (the full header: the bar isn't shown), nothing to measure
      const bar = tray.offsetParent;
      if (!bar) return;
      const t = tab.getBoundingClientRect();
      const x = t.left + t.width / 2;
      const y = t.top + t.height / 2;
      tray.style.setProperty('--tab-x', `${x - bar.getBoundingClientRect().left}px`);
      tray.style.setProperty('--tray-w', `${tray.offsetWidth}px`);
      const box = tray.getBoundingClientRect();
      const fromX = x - box.left;
      const fromY = y - box.top;
      tray.style.setProperty('--rip-x', `${fromX}px`);
      tray.style.setProperty('--rip-y', `${fromY}px`);
      tray.style.setProperty('--rip-from', `${Math.max(0, fromY - box.height)}px`);
      tray.style.setProperty('--rip-to', `${Math.hypot(Math.max(fromX, box.width - fromX), fromY)}px`);
      tray.style.setProperty('--tab-t', `${t.top - box.top}px`);
      tray.style.setProperty('--tab-r', `${box.right - t.right}px`);
      tray.style.setProperty('--tab-b', `${box.bottom - t.bottom}px`);
      tray.style.setProperty('--tab-l', `${t.left - box.left}px`);
      tray.style.setProperty('--tray-h', `${box.height}px`);
    };
    place();
    window.addEventListener('resize', place);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(place) : null;
    ro?.observe(tray);
    ro?.observe(tab);
    return () => {
      window.removeEventListener('resize', place);
      ro?.disconnect();
    };
  }, [trayRef, tabRef]);
}
