import { prefersReducedMotion } from '#lib/motion.js';

/*
  The room a talk's lines are read in: beside the film their paper scrolls by itself; under it, the page does,
  and what is left of the screen under the film and over the bottom bar is the room (the line's scroll-margin).
*/

/** Where in the room a line that is brought into it comes to rest: a little way down, so the one before it is seen. */
const REST = 0.18;
/** Further than this many rooms away, it is there at once: a long way run through is only a blur. */
const FAR = 3;

function roomOf(line) {
  const pane = line.closest('[data-reading-pane]');
  if (pane && getComputedStyle(pane).overflowY === 'auto') {
    const { top, bottom } = pane.getBoundingClientRect();
    return { top, bottom, scroller: pane };
  }
  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(line);
  return { top: parseFloat(scrollMarginTop), bottom: window.innerHeight - parseFloat(scrollMarginBottom), scroller: window };
}

/** Whether a line can be seen: its beginning within the first `part` of the room. */
export function isInSight(line, part = 1) {
  const { top, bottom } = roomOf(line);
  const at = line.getBoundingClientRect();
  return at.bottom > top + 8 && at.top < top + (bottom - top) * part;
}

/** Whether the lines have a pane of their own to scroll in. */
export const hasPane = (line) => roomOf(line).scroller !== window;

/** Brings a line into sight, softly; at once if asked, from far away, or for someone who wants no motion. */
export function bring(line, { atOnce = false } = {}) {
  const { top, bottom, scroller } = roomOf(line);
  const by = line.getBoundingClientRect().top - top - (bottom - top) * REST;
  const isFar = Math.abs(by) > (bottom - top) * FAR;
  scroller.scrollBy({ top: by, behavior: atOnce || isFar || prefersReducedMotion() ? 'instant' : 'smooth' });
}

/** Watches whether a line is in sight, or `what` in the room of that line: tell(boolean). Returns what ends it. */
export function watchSight(line, tell, what = line) {
  const { top, bottom, scroller } = roomOf(line);
  const io = new IntersectionObserver(([e]) => tell(e.isIntersecting), {
    root: scroller === window ? null : scroller,
    rootMargin: scroller === window ? `${-Math.round(top)}px 0px ${-Math.round(window.innerHeight - bottom)}px 0px` : '0px',
  });
  io.observe(what);
  return () => io.disconnect();
}
