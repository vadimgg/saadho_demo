import { between, byHand, LINES_END, threeStrokes } from '../ridge-own/flow/curves.js';

/* Where each part of it begins and ends, in screens scrolled: 1, and the first screen has left */
const LIGHT = [-0.2, 0.7];
const NIGHT = [0.92, 1.34];
const ASH = [1.35, 1.65];
const EMBERS = [1.62, 2];
/** In seconds: a wheel's notches are not seen, and the brush is never felt to come after the hand. */
const SOFT = 0.055;

/** The scrolling paints, forward and back (useFlow, pace). */
export function byScroll() {
  let on;
  return {
    step(at, seconds) {
      if (on === undefined || Math.abs(at - on) > 1.5) on = at;
      on += (at - on) * (1 - Math.exp(-seconds / SOFT));
      const rests = Math.abs(at - on) < 0.0004;
      if (rests) on = at;
      return {
        light: between(...LIGHT, on),
        night: 0.5 * between(...NIGHT, on) + 0.5 * byHand(between(...NIGHT, on)),
        powder: threeStrokes(between(...ASH, on)) + (1 - LINES_END) * between(...EMBERS, on),
        rests,
      };
    },
  };
}
