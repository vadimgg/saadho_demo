/*
  The way of the one light down the night (useLight.js), worked out from where things stand. All in px, from the night's own top left.

  A way is points in their order: { x, y, much, size, far, at }
    much   how much of the light is seen there: none of it inside a lamp, which is lit by it and hands it on
    size   how large it is, as a share
    far    how far along the way it is
    at     how far down the page has to be scrolled for the light to be sent there
*/

/** Where on the screen the light is, as shares of its height: on the thread low enough to come before one's eyes, and lower at the end, so that
    the last lamp is lit once the whole valley is in sight. */
const LINE = 0.66;
const LAST_LINE = 0.75;
/** Into how many pieces a curve is cut. */
const PIECES = 24;
/** So near a lamp it goes into it, and comes out of it, px. */
const INTO = 18;
/** How large it is as it comes to the hall, as a share: as the flame that burns there. */
const AT_HOME = 0.72;

const curve = (from, to, lean) =>
  Array.from({ length: PIECES }, (_, i) => {
    const t = (i + 1) / PIECES;
    const s = 1 - t;
    const mix = (a, b, c, d) => s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d;
    const down = (to.y - from.y) * lean;
    return { x: mix(from.x, from.x, to.x, to.x), y: mix(from.y, from.y + down, to.y - down, to.y) };
  });

/**
 * x:       where the thread hangs
 * marks:   [{ top, fire, foot, isLamp }]: a lamp's top, flame and foot; or an ember's
 * threads: [{ from, to }]: one before each mark, and the last, which ends in the dark
 * words:   { top, foot, left, right }: what the light goes round once it has left the thread
 * hall:    { x, y }: the flame in the hall
 * width, top, screen: how wide the night is, where it begins on the page, and how high the screen is
 *
 * Returns { points, stations, rests }: the stations are how far along the way each mark is, then the words, then the hall; the rests, where in each lamp
 * the light stays while that catches.
 */
export function wayOf({ x, marks, threads, words, hall, width, top, screen }) {
  const points = [];
  const stations = [];
  const put = (y, much, more) => points.push({ x, y, much, size: 1, ...more });
  marks.forEach(({ fire, foot, isLamp }, i) => {
    const { from, to } = threads[i];
    if (!i) put(from, 0);
    put(from + INTO, 1);
    if (isLamp) {
      // It goes in at the flame's tip, and there the lamp takes it
      put((to + fire) / 2, 1, { station: true });
      put(fire, 0, { isRest: true });
      put(foot, 0);
    } else put(fire, 1, { station: true });
  });
  const end = threads.at(-1).to;
  put(end, 1);

  // Round the words where there is room beside them, else down the page's margin; then in under the mountains, to the hall
  const room = width - words.right;
  const hasRoom = room > 120;
  const side = hasRoom ? words.right + Math.min(room / 2, 90) : words.left / 2;
  const under = Math.max(words.foot, hall.y - (hall.y - end) * 0.42);
  const aside = { x: side, y: hasRoom ? (words.top + under) / 2 : Math.max(words.top, end + 40) };
  const legs = [curve({ x, y: end }, aside, 0.5), ...(hasRoom ? [] : [[{ x: side, y: words.foot }]]), curve({ x: side, y: hasRoom ? aside.y : words.foot }, hall, hasRoom ? 0.42 : 0.55)];
  const air = legs.flat();
  air.forEach((point, i) => {
    const left = (air.length - 1 - i) / air.length;
    points.push({ ...point, much: 1, size: AT_HOME + (1 - AT_HOME) * Math.min(1, left * 2.5), station: i === air.length - 1 });
  });
  const wordsAt = points.findIndex(({ y }) => y >= words.top);
  points[wordsAt].isWords = true;

  let far = 0;
  points.forEach((point, i) => {
    const before = points[i - 1] ?? point;
    far += Math.hypot(point.x - before.x, point.y - before.y);
    const down = point.y > end ? (point.y - end) / (hall.y - end) : 0;
    const line = LINE + (LAST_LINE - LINE) * down;
    point.far = far;
    // Two at one height still come one after the other
    point.at = Math.max(top + point.y - line * screen, (before.at ?? -Infinity) + 0.01);
  });
  marks.forEach((_, i) => stations.push(points.filter(({ station }) => station)[i].far));
  stations.push(points[wordsAt].far, far);
  return { points, stations, rests: points.filter(({ isRest }) => isRest).map((point) => point.far) };
}

const between = (points, by, value) => {
  const i = points.findIndex((point) => point[by] > value);
  if (i < 0) return { before: points.at(-1), after: points.at(-1), t: 0 };
  if (!i) return { before: points[0], after: points[0], t: 0 };
  const [before, after] = [points[i - 1], points[i]];
  return { before, after, t: (value - before[by]) / (after[by] - before[by]) };
};
const mixed = ({ before, after, t }, key) => before[key] + (after[key] - before[key]) * t;

/** How far along the way the light is sent, with the page scrolled so far. */
export const farAt = (points, scrolled) => mixed(between(points, 'at', scrolled), 'far');

/** The light so far along the way: { x, y, much, size }. */
export function lightAt(points, far) {
  const here = between(points, 'far', far);
  return { x: mixed(here, 'x'), y: mixed(here, 'y'), much: mixed(here, 'much'), size: mixed(here, 'size') };
}

/** How far along the way the light is as it comes to this height. */
export const farOf = (points, y) => mixed(between(points, 'y', y), 'far');
