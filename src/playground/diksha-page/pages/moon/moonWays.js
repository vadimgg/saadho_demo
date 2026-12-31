/*
  What the moon does in each of its three places, as plain sums: from where its places are and how long it has been there, to the moons that are drawn (moonLight.js).
  Each is { begin(), step(state, seconds, places, reached), end(state), moons(state, places), isDone(state) }: `state` is changed in place.

    rise   the full moon comes up in its light
    way    one moon goes over the path and wanes, and leaves each step its light
    dark   the last of its light goes out, and it is still there

  places   [{ x, y, r }], one for each step, or the one
  reached  how many of them the reader has come to
*/

const smooth = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const mix = (a, b, t) => a + (b - a) * t;

/** How far it has waned over each step: 0 full, 1 dark. */
export const PHASES = { full: 0, gibbous: 0.33, half: 0.51, thin: 0.755, dark: 1 };
const STEPS = [PHASES.gibbous, PHASES.half, PHASES.thin];
/** What it still is as it comes to the first of them. */
const COMES = 0.08;

const RISE = 2.6;
export const rise = {
  begin: () => ({ t: 0 }),
  step: (s, dt, places, reached) => {
    if (reached) s.t += dt;
  },
  end: (s) => {
    s.t = RISE;
  },
  isDone: (s) => s.t >= RISE,
  moons: (s, [place]) => [{ ...place, turn: PHASES.full, light: smooth(s.t / RISE) }],
};

/* The thin moon is there as one comes, for a moment; then its light goes, and what stays is what one hadn't seen */
const LINGER = 1.1;
const GOES = 3.4;
export const dark = {
  begin: () => ({ t: 0 }),
  step: (s, dt, places, reached) => {
    if (reached) s.t += dt;
  },
  end: (s) => {
    s.t = LINGER + GOES;
  },
  isDone: (s) => s.t >= LINGER + GOES,
  moons: (s, [place]) => [{ ...place, turn: mix(0.84, PHASES.dark, smooth((s.t - LINGER) / GOES)), light: smooth(s.t / LINGER) }],
};

/* Steps beside each other: one moon, over all of them. It never goes faster than this (steps a second), starts and ends gently, and slows a little at each */
const PACE = 0.52;
/* Steps under each other: at each, the moon is as it was at the last, and wanes to what it is here. How long that takes */
const TURN = 2.8;

const isRow = (places) => places.length < 2 || Math.abs(places[1].x - places[0].x) > Math.abs(places[1].y - places[0].y);

export const way = {
  // at: how far the one moon has come, in steps (1: at the first); by: how fast it goes; each: how far each step's own has waned, where they lie under each other
  begin: () => ({ at: 0, by: 0, each: STEPS.map(() => 0) }),
  step(s, dt, places, reached) {
    const left = reached - s.at;
    const to = Math.min(PACE, Math.max(0, left) * 1.5);
    s.by += (to - s.by) * Math.min(1, dt * 2.6);
    s.at = Math.min(reached, s.at + s.by * dt);
    if (reached - s.at < 0.002) s.at = reached;
    for (let i = 0; i < reached; i++) if (!i || s.each[i - 1] > 0.6) s.each[i] = Math.min(1, s.each[i] + dt / TURN);
  },
  end(s, reached) {
    s.at = reached;
    s.each = s.each.map((is, i) => (i < reached ? 1 : is));
  },
  isDone: (s, places) => (isRow(places) ? s.at >= STEPS.length : s.each.every((is) => is >= 1)),
  moons(s, places) {
    const turns = [COMES, ...STEPS];
    if (!isRow(places)) {
      return places.map((place, i) => ({ ...place, turn: mix(turns[i], turns[i + 1], smooth((s.each[i] - 0.22) / 0.78)), light: smooth(s.each[i] / 0.34) }));
    }
    const wide = places[1].x - places[0].x;
    // It comes from beyond the first, a little higher
    const stops = [{ x: places[0].x - wide * 0.42, y: places[0].y - wide * 0.1, r: places[0].r }, ...places];
    const i = Math.min(stops.length - 2, Math.floor(s.at));
    const t = mix(s.at - i, smooth(s.at - i), 0.55);
    const moon = {
      x: mix(stops[i].x, stops[i + 1].x, t),
      y: mix(stops[i].y, stops[i + 1].y, t) - Math.sin(Math.PI * t) * wide * (i ? 0.07 : 0.02),
      r: mix(stops[i].r, stops[i + 1].r, t),
      turn: mix(turns[i], turns[i + 1], t),
      light: smooth(s.at / 0.5),
    };
    // Where it has been, its light stays: it comes up there once the moon has gone on from it, so that one never sees two at one place
    const left = places.slice(0, i).map((place, k) => {
      const gone = Math.hypot(moon.x - place.x, moon.y - place.y) / place.r;
      return { ...place, turn: STEPS[k], light: k < i - 1 ? 1 : smooth((gone - 1.8) / 1.9) };
    });
    return [...left, moon];
  },
};
