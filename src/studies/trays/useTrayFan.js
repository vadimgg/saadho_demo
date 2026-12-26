import { useLayoutEffect } from 'react';
import { TRAY_LINES, TRAY_PAPER } from '#nav/tabbar/TabTray.jsx';

/** Where a line is laid out on the paper, before anything turns or scales it: offsets from the
 *  paper's padding edge, through its scrolled content (the paper is the lines' offset parent:
 *  tray-fan.css positions it) */
function placeOn(line, paper) {
  let x = 0;
  let y = 0;
  for (let el = line; el && el !== paper; el = el.offsetParent) {
    x += el.offsetLeft;
    y += el.offsetTop;
  }
  return { x, y };
}

/**
 * fan's card (TrayFan): what its CSS (tray-fan.css) needs to know beyond open or closed.
 *
 * Pivots: every line of the card turns about the tab it opens from. On each line it sets
 * that pivot, the tab's centre in the line's own coordinates (--pivot-x, --pivot-y: its
 * transform-origin), and how far the line stands from the tab, as a share of the farthest
 * line's (--fan-reach: 1 for the section's name at the top), so the farther a line, the more
 * it is turned. Measured from where the lines are laid out, not where they're drawn: while the
 * card is gathered its lines are turned and its paper scaled, and their boxes would measure
 * that. Measured again whenever the card, its tab or the window changes size (as useTrayPlace
 * keeps the card over its tab), the paper scrolls (a long list), or the section changes.
 *
 * Leaving: replaced, while another tab's card opens straight over it (TabBar's `to`), the card
 * is marked data-leave="switch", so it gives way at once rather than folding beneath the new
 * one. Set before the browser next styles the card, so its leaving already follows it.
 */
export function useTrayFan(trayRef, tabRef, section, replaced) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    const tab = tabRef.current;
    const paper = tray?.querySelector(TRAY_PAPER);
    if (!paper || !tab) return;
    const measure = () => {
      // Without a bar to stand in (the full header: the bar isn't shown), nothing to measure
      if (!tray.offsetParent) return;
      const t = tab.getBoundingClientRect();
      const box = tray.getBoundingClientRect();
      // The tab's centre on the paper's plane: from the card's corner (the card itself never
      // turns or scales, only its paper), into the paper and through its scroll
      const tabX = t.left + t.width / 2 - box.left - paper.offsetLeft + paper.scrollLeft;
      const tabY = t.top + t.height / 2 - box.top - paper.offsetTop + paper.scrollTop;
      const lines = [...paper.querySelectorAll(TRAY_LINES)].map((line) => {
        const { x, y } = placeOn(line, paper);
        const far = Math.hypot(tabX - x - line.offsetWidth / 2, tabY - y - line.offsetHeight / 2);
        return { line, x: tabX - x, y: tabY - y, far };
      });
      const farthest = Math.max(1, ...lines.map((l) => l.far));
      for (const { line, x, y, far } of lines) {
        line.style.setProperty('--pivot-x', `${x}px`);
        line.style.setProperty('--pivot-y', `${y}px`);
        line.style.setProperty('--fan-reach', (far / farthest).toFixed(3));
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

  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    if (replaced) tray.dataset.leave = 'switch';
    else delete tray.dataset.leave;
  }, [trayRef, replaced]);
}
