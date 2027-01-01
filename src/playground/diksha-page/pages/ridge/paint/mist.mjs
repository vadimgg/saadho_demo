/*
  Morning mist between the night and the paper (RidgeMist.jsx): slate, a blue grey, a grey like stone, a pale warmth, paper, each lying where a slow unevenness has pushed it, so that
  it rolls and is no band. Mixed straight, slate and paper meet in a dirty green. Its first row is --night-painted, its last --paper.

    node src/playground/diksha-page/pages/ridge/paint/mist.mjs
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../mist.webp', import.meta.url));
const [w, h] = [1600, 440];
const STEPS = [[0, [23, 32, 36]], [0.14, [36, 46, 52]], [0.3, [80, 91, 98]], [0.45, [132, 139, 142]], [0.59, [182, 180, 175]], [0.73, [221, 208, 191]], [0.87, [246, 230, 207]], [1, [254, 242, 220]]];

const ease = (t) => t * t * (3 - 2 * t);
// The same every time: a number for each point of a coarse net
const at = (x, y, n) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const net = (x, y, n) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(x - i), ease(y - j)];
  return (at(i, j, n) * (1 - u) + at(i + 1, j, n) * u) * (1 - v) + (at(i, j + 1, n) * (1 - u) + at(i + 1, j + 1, n) * u) * v;
};
/** Long lying swells, −1 to 1. */
const swell = (x, y) => [[2.2, 1.4, 0.6], [5.5, 3.4, 0.28], [13, 9, 0.1], [30, 22, 0.02]].reduce((sum, [across, down, much], n) => sum + (net(x * across + n * 9, y * down, n) * 2 - 1) * much, 0);
const colour = (t) => {
  const i = Math.max(1, STEPS.findIndex(([s]) => s >= t));
  const [[a, from], [b, to]] = [STEPS[i - 1], STEPS[i]];
  return from.map((c, k) => c + ((to[k] - c) * (t - a)) / (b - a));
};

const picture = Buffer.alloc(w * h * 3);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const t = y / (h - 1);
    const moved = t + swell(x / w, t) * 0.12 * Math.sin(Math.PI * t) ** 1.3;
    picture.set(colour(Math.min(1, Math.max(0, moved))).map((c, k) => Math.round(c + (at(x, y, k + 9) - 0.5) * 1.4)), (y * w + x) * 3);
  }
}
await sharp(picture, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 86 }).toFile(OUT);
console.log(OUT);
