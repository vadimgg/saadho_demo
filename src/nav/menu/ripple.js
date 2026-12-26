/*
  The phone menu's ripple (menu.css): the menu shows through a circle centred on the
  button that opened it, widening from nothing to past the farthest corner of the
  screen. Its pace (--ripple-open) is a token; this reads it, so the header's timing
  can't drift from the menu's (and under reduced motion, where it takes no time, the
  header simply doesn't wait).
*/
import { paceOf } from '#lib/pace.js';

/** The ripple's opening, read from the tokens. */
const rippleOpen = () => paceOf(document.documentElement, '--ripple-open');

/** Centre (the button) and the radius that reaches past the farthest corner. */
export function rippleGeometry(origin) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const o = origin ?? { x: W - 26, y: 32, size: 44 };
  const R = Math.hypot(Math.max(o.x, W - o.x), Math.max(o.y, H - o.y)) * 1.04 + 24;
  return { o, R, W, H };
}

/**
 * Donate's pulse, spreading from `pill` over the menu (useMenuSteps, usePulseExit,
 * MenuPulse): its centre, in the menu's own coordinates (`box`, the menu's scroller), the
 * reach past the farthest corner, and its pace from the CSS (menu.css: --pulse-pace,
 * --pulse-clay-at, --pulse-paper-at, --pulse-edge), so script and CSS never drift apart.
 * Returns { x, y, r, pace (lib/pace.js), clayAt, paperAt, edge }.
 */
export function pulseFrom(pill, box) {
  const at = pill.getBoundingClientRect();
  const x = at.left + at.width / 2;
  const y = at.top + at.height / 2 + box.scrollTop;
  return {
    x,
    y,
    r: rippleGeometry({ x, y }).R,
    pace: paceOf(box, '--pulse-pace'),
    clayAt: paceOf(box, '--pulse-clay-at').ms,
    paperAt: paceOf(box, '--pulse-paper-at').ms,
    edge: parseFloat(getComputedStyle(box).getPropertyValue('--pulse-edge')) || 0,
  };
}

/** A button's ripple origin: its centre and size (a tap area is about 48px). */
export const originOf = (el) => {
  const r = el?.getBoundingClientRect?.();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height, 48) } : null;
};

/**
 * How long after it starts a ripple centred on o, widening to r at its pace (lib/pace.js),
 * takes to reach point (ms). Donate's pulse uses it to know when it passes the page's
 * name and the header's marks.
 */
export function reachAt(o, r, point, pace) {
  return reachDistance(Math.hypot(point.x - o.x, point.y - o.y), r, pace);
}

// The same, for a distance from the centre (px)
function reachDistance(distance, r, { ms, timeAt }) {
  return timeAt(Math.min(1, distance / r)) * ms;
}

/**
 * How long after opening the ripple has spread under the whole header bar (ms).
 * Opened from the ☰ it's quick; from the bottom bar it takes most of the ripple's
 * time. The header waits for it before clearing its glass, so the page under the
 * bar is never seen sharp.
 */
export function headerCoveredAt(origin, barH = 64) {
  const { o, R, W } = rippleGeometry(origin);
  const far = Math.max(...[[0, 0], [W, 0], [0, barH], [W, barH]].map(([x, y]) => Math.hypot(x - o.x, y - o.y)));
  return reachDistance(far, R, rippleOpen());
}
