/** How far `t` is between two places, 0 to 1. */
export const between = (from, to, t) => Math.min(1, Math.max(0, (t - from) / (to - from)));
/** Sets off and settles as a hand does. */
export const byHand = (t) => t * t * (3 - 2 * t);

/** Where the three strokes of ash lie in their map (paint/night.py, ash), [begins, ends]; after the last of them comes the light on the clouds. */
const STROKES = [[0, 0.28], [0.25, 0.53], [0.5, 0.79]];
/** Three strokes, each with a beginning and an end of its own. t: 0 to 1, all three */
export function threeStrokes(t) {
  const i = Math.min(2, Math.floor(t * 3));
  const [from, to] = STROKES[i];
  return Math.max(from, i ? STROKES[i - 1][1] : 0) + (to - Math.max(from, i ? STROKES[i - 1][1] : 0)) * (0.35 * (t * 3 - i) + 0.65 * byHand(t * 3 - i));
}
export const LINES_END = STROKES[2][1];
