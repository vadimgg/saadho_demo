/*
  The mountains of the Path (assets/paintings/misty-mountains.webp, ours) by moonlight, the sky over them cut away so that the moon can come up from behind: night-range.webp beside this folder.

    node src/playground/diksha-page/given/parts/moon/paint/range.mjs
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../night-range.webp', import.meta.url));
const { data, info } = await sharp('assets/paintings/misty-mountains.webp').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Snow and sky are of one colour: the line between them is where the painting changes most from one point to the next, near where the eye sees it (of 1600 × 900)
const SEEN = [[0, 566], [100, 585], [222, 556], [290, 573], [410, 529], [500, 562], [585, 535], [675, 491], [790, 519], [850, 501], [890, 502], [1000, 456], [1127, 403], [1175, 430], [1225, 460], [1290, 479], [1390, 447], [1480, 482], [1540, 494], [1600, 508]];
const NEAR = 15;
const light = (x, y) => 0.3 * data[(y * w + x) * 3] + 0.4 * data[(y * w + x) * 3 + 1] + 0.3 * data[(y * w + x) * 3 + 2];
const seen = (x) => {
  const i = Math.max(1, SEEN.findIndex(([at]) => at >= x)), [x0, y0] = SEEN[i - 1], [x1, y1] = SEEN[i];
  return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
};
// The best way from left to right: along the strongest edges, in small steps
const ways = [];
for (let x = 0; x < w; x++) {
  const mid = seen(x);
  ways.push(Array.from({ length: NEAR * 2 + 1 }, (_, k) => {
    const y = mid - NEAR + k;
    const edge = Math.abs(light(x, y + 1) - light(x, y - 1)) + 0.5 * Math.abs(light(Math.min(w - 1, x + 1), y) - light(Math.max(0, x - 1), y));
    let best = { sum: x ? -Infinity : 0, from: 0 };
    if (x) ways[x - 1].forEach((p, j) => {
      const step = Math.abs(y - p.y);
      if (step <= 4 && p.sum - step * 0.7 > best.sum) best = { sum: p.sum - step * 0.7, from: j };
    });
    return { y, from: best.from, sum: best.sum + Math.min(edge, 9) };
  }));
}
const skyline = new Array(w);
let k = ways[w - 1].reduce((b, p, i, all) => (p.sum > all[b].sum ? i : b), 0);
for (let x = w - 1; x >= 0; x--) {
  skyline[x] = ways[x][k].y;
  k = ways[x][k].from;
}

const out = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const l = light(x, y);
    const body = Math.max(0, 244 - l) / 70; // what is darker than the paper stands a little lighter than the night, as mist in the moon's light
    // Snow is bright on the far peaks; lower down, what is bright is mist, and dark by night
    const snow = smooth(232, 246, l) * smooth(h * 0.72, h * 0.6, y) * smooth(150, 20, y - skyline[x]);
    out.set([23 + body * 52 + snow * 44, 32 + body * 60 + snow * 48, 36 + body * 66 + snow * 48, 255 * smooth(-1.2, 1.2, y - skyline[x])].map(Math.round), i * 4);
  }
}
await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 82, alphaQuality: 80 }).toFile(OUT);
console.log(OUT);
