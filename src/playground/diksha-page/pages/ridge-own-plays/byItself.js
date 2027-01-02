import { between, byHand, LINES_END, threeStrokes } from '../ridge-own/flow/curves.js';

/** The light comes with the scrolling, as the first screen goes up: [from, to], in screens. */
const LIGHT = [-0.2, 0.7];
/** It begins when this much of the first screen has left: then the whole moon is there. */
const BEGINS = 0.8;
/* In seconds: how long the full moon stands, how long it takes to go, how long there is nothing, the three strokes, and the light on the clouds, for which nobody waits */
const TIMES = { full: 0.25, goes: 1.9, nothing: 0.05, ash: 1.35, embers: 1.6 };
const GOES = TIMES.full;
const NOTHING = GOES + TIMES.goes;
const ASH = NOTHING + TIMES.nothing;
const EMBERS = ASH + TIMES.ash;
const END = EMBERS + TIMES.embers;
/** Who scrolls on carries it along, up to this many times as fast: the third line is there before the picture lets go. */
const MOST = 4;
/** …from here on, in screens: until then the full moon is looked at. */
const CARRIES = 0.97;
const SOFT = 0.055;

/** It plays once, as soon as one is there, and stays as it is at its end (useFlow, pace). */
export function byItself() {
  let on;
  let t = -1;
  return {
    step(at, seconds, letsGo) {
      // Come to from below, or passed in a leap: it is done
      if (at > letsGo + 0.4) t = END;
      if (on === undefined) on = at;
      on += (at - on) * (1 - Math.exp(-seconds / SOFT));
      if (Math.abs(at - on) < 0.0004) on = at;
      if (t < 0 && on >= BEGINS) t = 0;
      else if (t >= 0 && t < END) {
        const least = EMBERS * between(CARRIES, letsGo - 0.12, at);
        t = Math.min(END, t + seconds * Math.min(MOST, 1 + 3 * Math.max(0, least - t)));
      }
      return {
        light: Math.max(between(...LIGHT, on), t < 0 ? 0 : between(...LIGHT, BEGINS) + between(0, 1.2, t)),
        night: byHand(between(GOES, NOTHING, t)),
        powder: threeStrokes(between(ASH, EMBERS, t)) + (1 - LINES_END) * byHand(between(EMBERS - 0.15, END, t)),
        rests: on === at && (t < 0 || t >= END),
      };
    },
  };
}
