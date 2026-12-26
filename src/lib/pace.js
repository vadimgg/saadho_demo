/*
  Paces written in the CSS, for script that moves things in step with it: a time and a curve, like
  '780ms cubic-bezier(0.22, 1, 0.36, 1)', so timings live in one place. The build writes them shorter
  ('.78s'), so nothing else should read a time from the CSS with parseFloat().
*/

const LINEAR = [0, 0, 1, 1];

// One coordinate of a cubic-bezier's point, s of the way along it (0…1)
const along = (s, a, b) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s ** 2 * b + s ** 3;

/** On the curve, the one coordinate where the other is `value` (both 0…1). */
function across(value, [a1, b1], [a2, b2]) {
  if (value <= 0 || value >= 1) return value <= 0 ? 0 : 1;
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (along(mid, a1, b1) < value) lo = mid;
    else hi = mid;
  }
  return along((lo + hi) / 2, a2, b2);
}

/**
 * Reads a pace: { ms, css, at, timeAt }. Without a curve it is even (linear), without a time it is 0.
 *   css          the curve, for an animation's easing
 *   at(t)        how far along the motion is, t of the way through its time (both 0…1)
 *   timeAt(p)    when it gets that far, the other way round
 */
export function readPace(value = '') {
  const [, time, unit] = value.match(/(-?[\d.]+)(ms|s)\b/) ?? [];
  const curve = value.match(/cubic-bezier\(([^)]+)\)/)?.[1].split(',').map(Number);
  const [x1, y1, x2, y2] = curve ?? LINEAR;
  return {
    ms: time ? parseFloat(time) * (unit === 's' ? 1000 : 1) : 0,
    css: curve ? `cubic-bezier(${curve.join(', ')})` : 'linear',
    at: (t) => across(t, [x1, x2], [y1, y2]),
    timeAt: (p) => across(p, [y1, y2], [x1, x2]),
  };
}

/** The pace an element's custom property says: paceOf(dialog, '--hp-open'). */
export const paceOf = (el, name) => readPace(getComputedStyle(el).getPropertyValue(name));
