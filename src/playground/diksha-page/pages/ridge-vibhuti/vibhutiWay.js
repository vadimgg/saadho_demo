/*
  What happens in the sky of `ridge-vibhuti`, as plain sums: from how many seconds it has gone on, to the lights that are drawn (vibhutiLight.js).
  The moon is there, full, for a good while; it wanes, and its gold goes from the clouds; for a breath there is nothing; then, where it stood, one point of light, and from it
  the three lines.
*/
const smooth = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** How much of a stretch of time has gone by, gently off and gently to its end. */
const during = (t, [from, to]) => smooth((t - from) / (to - from));

const WANES = [2.2, 6.7];
const GOLD_GOES = [2.5, 6.6];
const POINT_COMES = [7.0, 8.6];
const LINES_COME = [7.6, 10.9];

/** When it is as it stays. */
export const ALL = 10.9;

/** The lights after `t` seconds. `isEven`: nothing goes over the sky, each light only comes or goes (reduced motion). */
export function lightsAt(t, isEven = false) {
  const waned = during(t, WANES);
  return {
    turn: isEven ? 0 : waned,
    moon: isEven ? 1 - waned : 1,
    gold: 1 - during(t, GOLD_GOES),
    sign: during(t, LINES_COME),
    point: during(t, POINT_COMES),
    even: isEven ? 1 : 0,
  };
}
