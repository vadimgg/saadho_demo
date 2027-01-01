/*
  Clouds by moonlight, in the night of `dusk`: moonlit-clouds.webp beside this folder.

    node src/playground/diksha-page/given/parts/moon/paint/clouds.mjs <1019350.jpg>

  A photograph of the full moon behind clouds, https://pxhere.com/en/photo/1019350, CC0 (public domain): free for any use. Its clouds and the light in them are as they
  were. Its own small moon is taken out, for ours comes up there; and its colours go from the slate of the night over bronze to ivory, by how light it is and how near the moon.
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../moonlit-clouds.webp', import.meta.url));
const WIDTH = 2000;
// Its moon, in widths of the picture: where, and how large with its bright edge
const MOON = { x: 0.499, y: 0.3683, r: 0.036 };

const NIGHT = [23, 32, 36]; // --night-painted
const NEAR = [[0, NIGHT], [0.28, [44, 48, 48]], [0.52, [92, 79, 61]], [0.78, [160, 128, 86]], [1, [226, 190, 138]]];
const FAR = [[0, NIGHT], [0.3, [36, 46, 51]], [0.6, [64, 72, 74]], [1, [128, 124, 112]]];

const { data, info } = await sharp(process.argv[2]).resize(WIDTH).greyscale().blur(0.6).raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels } = info;
const light = Float32Array.from({ length: w * h }, (_, i) => data[i * channels] / 255);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Where its moon was: as light as it is round it, with the cloud from beside it
const cx = MOON.x * w, cy = MOON.y * w, r = MOON.r * w;
const ring = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * 2 * Math.PI, x = cx + Math.cos(a) * r * 1.12, y = cy + Math.sin(a) * r * 1.12;
  return { x, y, v: light[Math.round(y) * w + Math.round(x)] };
});
const before = light.slice();
for (let y = Math.floor(cy - r * 1.1); y < cy + r * 1.1; y++) {
  for (let x = Math.floor(cx - r * 1.1); x < cx + r * 1.1; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r * 1.08) continue;
    let sum = 0, all = 0;
    for (const p of ring) {
      const near = 1 / ((p.x - x) ** 2 + (p.y - y) ** 2 + 30);
      sum += p.v * near;
      all += near;
    }
    const by = Math.round(y) * w + Math.round(x - r * 2.5);
    const filled = sum / all + (before[by] - 0.45) * 0.4 * smooth(r, r * 0.6, d);
    const i = y * w + x;
    light[i] = filled + (light[i] - filled) * smooth(r * 0.98, r * 1.08, d);
  }
}

const along = (ramp, v) => {
  const i = Math.max(1, ramp.findIndex(([to]) => v <= to));
  const [a, from] = ramp[i - 1], [b, to] = ramp[i], t = (v - a) / (b - a);
  return from.map((c, k) => c + (to[k] - c) * t);
};
const out = Buffer.alloc(w * h * 3);
for (let i = 0; i < w * h; i++) {
  const far = smooth(0.12, 0.5, Math.hypot((i % w) - cx, (Math.floor(i / w) - cy) * 1.15) / w);
  // The night between the clouds is the page's: nothing of the picture is darker
  const v = Math.min(1, Math.max(0, light[i] - 0.05) / 0.85) ** (1.12 + 0.2 * far);
  const near = along(NEAR, v), away = along(FAR, v);
  for (let c = 0; c < 3; c++) out[i * 3 + c] = near[c] + (away[c] - near[c]) * far;
}
await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 84, smartSubsample: true }).toFile(OUT);
console.log(OUT);
