/*
  The mountains of the Path (assets/paintings/misty-mountains.webp, ours) at two more of their hours, drawn point by point from that one picture, so that every peak stands where it stands
  by day and by night. The line of the sky is the one found for the night (given/parts/moon/paint/range.mjs), taken from its picture.

    evening.webp       the last light on the snow, the valleys already blue, and night at its foot; over it the clouds of the morning, warmer
    first-light.webp   the land still blue, the first sun on the highest snow, and mist as bright as sand in the valleys

    node src/playground/diksha-page/pages/ridge/paint/hours.mjs
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const out = (name) => fileURLToPath(new URL(`../${name}.webp`, import.meta.url));
const raw = async (file) => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const day = await raw('assets/paintings/misty-mountains.webp');
const night = await raw('src/playground/diksha-page/given/parts/moon/night-range.webp');
const { width: w, height: h } = day.info;

const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A colour by how far down the picture it is: [[height, colour], …] */
const down = (steps) => (v) => {
  const i = steps.findIndex(([at]) => at >= v);
  if (i < 1) return steps[i ? steps.length - 1 : 0][1];
  return mix(steps[i - 1][1], steps[i][1], smooth(steps[i - 1][0], steps[i][0], v));
};

const NIGHT = [23, 32, 36];
const SAND = [247, 230, 201];
/* What is snow or mist by day (lit), and what is rock and wood (shade), at each height; and what the clouds over it are */
const HOURS = {
  evening: {
    lit: down([[0.44, [253, 226, 194]], [0.56, [226, 205, 190]], [0.68, [150, 160, 168]], [0.8, [78, 94, 104]], [0.94, NIGHT]]),
    shade: down([[0.44, [150, 158, 168]], [0.56, [120, 132, 144]], [0.68, [84, 100, 112]], [0.8, [46, 60, 68]], [0.94, NIGHT]]),
    clouds: [244, 196, 152],
    cloudy: 0.75,
  },
  'first-light': {
    lit: down([[0.44, [250, 205, 134]], [0.52, [214, 184, 148]], [0.62, [156, 160, 162]], [0.74, [214, 204, 188]], [0.9, SAND]]),
    shade: down([[0.44, [74, 90, 102]], [0.56, [82, 98, 110]], [0.66, [118, 128, 134]], [0.78, [190, 184, 174]], [0.9, SAND]]),
    clouds: [0, 0, 0],
    cloudy: 0,
  },
};

const light = (i) => 0.3 * day.data[i * 4] + 0.4 * day.data[i * 4 + 1] + 0.3 * day.data[i * 4 + 2];
for (const [name, { lit, shade, clouds, cloudy }] of Object.entries(HOURS)) {
  const picture = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const [bright, dark] = [lit(y / h), shade(y / h)];
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const land = night.data[i * 4 + 3] / 255;
      const colour = mix(bright, dark, smooth(243, 205, light(i)));
      // The clouds by day are paper a little warmer: how much warmer is how thick they are
      const cloud = clamp((240 - day.data[i * 4 + 2] - 14) / 46) * cloudy * smooth(0.04, 0.22, y / h);
      const alpha = land + (1 - land) * cloud;
      const both = alpha ? mix(clouds, colour, land / alpha) : bright;
      picture.set([...both, alpha * 255].map(Math.round), i * 4);
    }
  }
  await sharp(picture, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 84, alphaQuality: 84 }).toFile(out(name));
  console.log(out(name));
}
