/*
  How the mist goes over the eight remembrances: what one sees of each layer, by how far one has read.

  `read` counts the remembrances: 1 as the first is at its place, 2 as the second is, 6 as “The Guru does not walk for you.” is, 8.6 as the picture leaves.
  Between two rows everything goes evenly from the one to the other.

    far, mid, low, near   how much there is of each layer of mist: over the ranges, in banks, in the valley behind the hill, over the hill
    came                  how far the one who walks has come, 0 to 1
*/
const WAY = [
  { read: 1, far: 1, mid: 1, low: 1, near: 1, came: 0 },
  { read: 5, far: 0.86, mid: 0.8, low: 1, near: 0.85, came: 0.84 },
  { read: 6, far: 0.8, mid: 0.72, low: 0.95, near: 0.8, came: 0.93 },
  { read: 7, far: 0.42, mid: 0.34, low: 0.75, near: 0.4, came: 1 },
  { read: 8, far: 0.06, mid: 0.12, low: 0.58, near: 0.22, came: 1 },
  { read: 8.5, far: 0, mid: 0.04, low: 0.52, near: 0.16, came: 1 },
];

export const LAYERS = ['far', 'mid', 'low', 'near'];

/** What there is to see at `read`. */
export function mistAt(read) {
  const next = WAY.findIndex((row) => row.read >= read);
  if (next === 0) return WAY[0];
  if (next < 0) return WAY.at(-1);
  const [a, b] = [WAY[next - 1], WAY[next]];
  const part = (read - a.read) / (b.read - a.read);
  return Object.fromEntries(Object.keys(a).map((name) => [name, a[name] + (b[name] - a[name]) * part]));
}

/** From 0 to 1, soft at both ends. */
export const soft = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
