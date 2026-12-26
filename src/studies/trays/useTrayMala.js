import { useLayoutEffect } from 'react';
import { TRAY_HEAD, TRAY_PAPER } from '#nav/tabbar/TabTray.jsx';

// The lines strung on the thread (TrayMala's own: its pages and groups' titles)
const LINES = '.tray-mala__line';

/** Where an element is laid out down the paper's content, before any scrolling (the paper is
 *  its offset parent: tray-mala.css positions it) */
function topOn(el, paper) {
  let y = 0;
  for (let n = el; n && n !== paper; n = n.offsetParent) y += n.offsetTop;
  return y;
}

/**
 * mala's card (TrayMala): what its CSS (tray-mala.css) needs to know beyond open or closed,
 * measured from the layout (offsets, so a tab's press or a line's arrival never skews them).
 *
 * Side: the names sit on whichever side of the thread has more room (data-side, left or right
 * of it): the thread rises at the tab's centre, so they go left of a tab right of the bar's
 * middle, and right of one left of it. Right of the middle one too: the room is the same either
 * side, and names that begin at their beads read as a list does (a wrapped name's lines start
 * together), within the thumb's reach.
 * Seat: how high the tab's drawing begins over the bar's foot (--mala-seat), for a meru of the
 * card's own to sit on it when the tab isn't on the coin.
 * Thread: from the section's name (its middle, as the paper is scrolled) down to the card's
 * foot (--thread-top); and, on each line, how far up the thread its bead is, from 0 at the
 * meru to 1 at the name (--rise), so each is put down as the brush passes it.
 *
 * Measured as it mounts and again whenever the card, its tab or the window changes size (an
 * editor's longer name wrapping, the fonts arriving), the paper scrolls (a long list), or the
 * section changes.
 */
export function useTrayMala(trayRef, tabRef, section) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    const tab = tabRef.current;
    const paper = tray?.querySelector(TRAY_PAPER);
    if (!paper || !tab) return;
    const measure = () => {
      // Without a bar to stand in (the full header: the bar isn't shown), nothing to measure
      const bar = tray.offsetParent;
      if (!bar) return;
      const mid = tab.offsetLeft + tab.offsetWidth / 2;
      tray.dataset.side = mid > bar.clientWidth / 2 + 1 ? 'left' : 'right';
      const seat = bar.offsetHeight - tab.offsetTop - parseFloat(getComputedStyle(tab).paddingTop);
      tray.style.setProperty('--mala-seat', `${seat}px`);

      // The paper's content, in the card's own coordinates as it is scrolled now
      const base = paper.offsetTop - paper.scrollTop;
      const head = paper.querySelector(TRAY_HEAD);
      const top = head ? Math.max(0, base + topOn(head, paper) + head.offsetHeight / 2) : 0;
      const foot = tray.offsetHeight;
      const run = Math.max(1, foot - top);
      tray.style.setProperty('--thread-top', `${top}px`);
      for (const line of paper.querySelectorAll(LINES)) {
        const at = base + topOn(line, paper) + line.offsetHeight / 2;
        line.style.setProperty('--rise', Math.min(1, Math.max(0, (foot - at) / run)).toFixed(3));
      }
    };
    measure();
    window.addEventListener('resize', measure);
    paper.addEventListener('scroll', measure, { passive: true });
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    ro?.observe(tray);
    ro?.observe(tab);
    return () => {
      window.removeEventListener('resize', measure);
      paper.removeEventListener('scroll', measure);
      ro?.disconnect();
    };
  }, [trayRef, tabRef, section]);
}
