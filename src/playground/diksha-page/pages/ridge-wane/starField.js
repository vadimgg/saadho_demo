/*
  The stars of a night nobody has counted: where each is, how bright, how warm, and when it is seen. No sky of a certain day, and no constellation, is meant by it.
  The same each time (they are drawn from a seed), in CSS px from the middle of the sky's upper edge.
*/
export const FIELD = { width: 3200, height: 1500 };
/** One star to so many square px of sky. */
const ROOM = 380;

/** Numbers that look like chance and are the same on every screen. */
function chance(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How thick with stars the sky is, place by place: soft patches, 0–1, on a grid that a texture can hold. */
function thickness(next, across = 128, down = 64) {
  const grid = new Float32Array(across * down);
  for (const [cells, much] of [[5, 0.55], [11, 0.3], [24, 0.15]]) {
    const rows = Math.ceil(cells / 2) + 2, points = Array.from({ length: (cells + 2) * rows }, next);
    for (let y = 0; y < down; y++) {
      for (let x = 0; x < across; x++) {
        const u = (x / across) * cells, v = (y / down) * (cells / 2), i = Math.floor(u), j = Math.floor(v);
        const ease = (t) => t * t * (3 - 2 * t), s = ease(u - i), t = ease(v - j), at = (a, b) => points[b * (cells + 2) + a];
        grid[y * across + x] += much * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
      }
    }
  }
  return { grid: grid.map((v) => Math.min(1, Math.max(0, (v - 0.28) / 0.44))), across, down };
}

/**
 * { stars, thick }: stars, six numbers each (x, y, how wide, how bright, how warm −1…1, and how far the moon has waned when it comes, 0–1);
 * thick { grid, across, down }, of FIELD
 */
export function starField(seed = 11) {
  const next = chance(seed), thick = thickness(next), stars = [];
  for (let left = (FIELD.width * FIELD.height) / ROOM; left > 0; left--) {
    const u = next(), v = next();
    const here = thick.grid[Math.floor(v * thick.down) * thick.across + Math.floor(u * thick.across)];
    if (next() > 0.16 + 0.84 * here) continue;
    // Very many faint ones, and a few bright
    const bright = Math.min(1, 0.13 * (1 - next()) ** -0.64 - 0.06);
    const first = 0.12 + 0.72 * (1 - Math.sqrt(bright)) ** 0.9;
    stars.push((u - 0.5) * FIELD.width, v * FIELD.height, 1.5 + 3.4 * Math.sqrt(bright) * (0.8 + 0.4 * next()), 0.16 + 0.84 * bright ** 0.8, (next() - 0.42) * 1.6, Math.min(0.9, first + (next() - 0.5) * 0.22));
  }
  return { stars: new Float32Array(stars), thick };
}
