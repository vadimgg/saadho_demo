/* The torn edge of ProseFolio's photograph: a line torn by hand, drawn once from a seed, so it
   is the same on every visit. Two lines, one a little beyond the other: the print's own edge,
   and the white core of the paper that a tear lays bare beyond it, wider in some places than
   others, as a tear runs at a slant through the sheet. Each is one tile of the edge, which
   repeats along it without a seam (its two ends meet at the same depth), as a mask: opaque on
   the photo's side. The tile's size on the page is prose-folio.css's (--folio-tear-len,
   --folio-tear-depth); here it is only drawn, in the same units. */

// One tile: how far along the edge it runs and how deep the tear may bite, and its fineness
const LEN = 480;
const DEPTH = 36;
const STEP = 3;
const SEED = 7;

// A small seeded random (mulberry32): the same tear every time
function randomFrom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth wandering that comes back to where it began over n points: a value every `every`
// points, eased from one to the next
function wander(n, every, random) {
  const knots = Array.from({ length: Math.ceil(n / every) }, () => random() * 2 - 1);
  return Array.from({ length: n }, (_, i) => {
    const k = Math.floor(i / every);
    const f = (1 - Math.cos(((i % every) / every) * Math.PI)) / 2;
    return knots[k % knots.length] * (1 - f) + knots[(k + 1) % knots.length] * f;
  });
}

const random = randomFrom(SEED);
const n = LEN / STEP;
const turn = (i, k, phase) => Math.sin((2 * Math.PI * k * i) / n + phase);
const phases = [1, 2, 3].map(() => random() * 2 * Math.PI);
const drift = wander(n, 7, random);
const core = wander(n, 11, random);

// The print's edge: a long slow wave, a shorter one over it, and the fibres' fine roughness
const edge = Array.from({ length: n }, (_, i) => {
  const wave = 0.3 * turn(i, 1, phases[0]) + 0.16 * turn(i, 2, phases[1]) + 0.1 * turn(i, 3, phases[2]);
  const rough = (random() * 2 - 1) * 0.035;
  return DEPTH * (0.42 + 0.62 * wave + 0.14 * drift[i] + rough);
});

// The paper's white core beyond it: from a hair to a few px, with a stray fibre here and there
const fibre = edge.map((y, i) => {
  const bare = 0.6 + 3.2 * Math.max(0, core[i]) ** 1.5 + random() * 0.5;
  const stray = random() < 0.05 ? 0.8 + random() * 1.2 : 0;
  return Math.min(DEPTH - 0.5, y + bare + stray);
});

const round = (v) => Math.round(v * 10) / 10;

// Along the foot: the photo above the line, which is walked back from the tile's far end (where
// it meets its start again). Across a side: the same line turned on its diagonal, the photo to
// its left
function foot(line) {
  const back = line
    .map((y, i) => `L${i * STEP} ${round(y)}`)
    .reverse()
    .join('');
  return `M0 0H${LEN}V${round(line[0])}${back}Z`;
}

function side(line) {
  const down = line.map((y, i) => `L${round(y)} ${i * STEP}`).join('');
  return `M0 0${down}L${round(line[0])} ${LEN}H0Z`;
}

const mask = (w, h, d) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><path d='${d}'/></svg>")`;

/** The four masks, as custom properties for the photograph's frame to carry (style). */
export const FOLIO_TEAR = {
  '--folio-tear': mask(LEN, DEPTH, foot(edge)),
  '--folio-tear-fibre': mask(LEN, DEPTH, foot(fibre)),
  '--folio-tear-side': mask(DEPTH, LEN, side(edge)),
  '--folio-tear-side-fibre': mask(DEPTH, LEN, side(fibre)),
};
