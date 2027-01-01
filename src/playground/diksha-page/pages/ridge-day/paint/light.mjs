/*
  The light round Gurudev in the garden (assets/photos/garden-satsang.jpg): where the photograph is, and where the page's paper has taken its place. Only that: the
  photograph is never touched, this is the mask it is seen through (DayGaze.jsx). Drawn on the picture's own ground, so it stays at the same leaves however large he is.

    light-beside.webp   the words at his side: the garden goes out towards them, over him and at his feet
    light-over.webp     the words under him (a phone): over him and at his feet

  Its edge is a field of light whose line wanders (WANDER), and in which the dark leaves and branches hold out a little longer than the light between them (HOLD),
  as the last strokes of a wash do. Round him (HIM) there is no such thing: he is whole, or he goes out evenly.

    node src/playground/diksha-page/pages/ridge-day/paint/light.mjs
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const W = 1280;
const H = 853;
const WANDER = 0.07;
const HOLD = 0.5;
const photo = await sharp('assets/photos/garden-satsang.jpg').resize(W, H, { fit: 'fill' }).greyscale().blur(3.2).raw().toBuffer();
// What is dark beside what is round it, not what is dark at all: a trunk is not one large stroke
const round = await sharp('assets/photos/garden-satsang.jpg').resize(W, H, { fit: 'fill' }).greyscale().blur(34).raw().toBuffer();

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix = (a, b, t) => a + (b - a) * t;
/** A line through points [at, value], soft between them. */
const through = (points) => (x) => {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [at, value] = points[i];
    const [before, last] = points[i - 1];
    if (x <= at) return mix(last, value, smooth(before, at, x));
  }
  return points.at(-1)[1];
};

const dot = (x, y, seed) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x, y, seed) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(0, 1, x - i), smooth(0, 1, y - j)];
  return mix(mix(dot(i, j, seed), dot(i + 1, j, seed), u), mix(dot(i, j + 1, seed), dot(i + 1, j + 1, seed), u), v) - 0.5;
};
const wander = (x, y, seed) => noise(x * 6, y * 4, seed) * 1.3 + noise(x * 15, y * 10, seed + 1) * 0.4 + noise(x * 41, y * 29, seed + 2) * 0.12;

/** Where he is: 1 on him, 0 in the garden. */
const HIM = (x, y) => {
  const head = Math.hypot((x - 0.6) / 0.11, (y - 0.38) / 0.2);
  const body = Math.hypot((x - 0.61) / 0.17, (y - 0.68) / 0.27);
  return Math.max(1 - smooth(0.8, 1.35, head), 1 - smooth(0.75, 1.2, body));
};

/* Each side: where the middle of its edge is, and half its width, along the side */
const LIGHTS = {
  'light-beside': {
    left: [through([[0.05, 0.27], [0.18, 0.325], [0.3, 0.425], [0.5, 0.44], [0.75, 0.45]]), through([[0.05, 0.2], [0.22, 0.15], [0.34, 0.1], [0.7, 0.1]])],
    top: [through([[0.25, 0.14], [0.45, 0.13], [0.6, 0.1], [0.75, 0.12], [0.85, 0.11]]), through([[0.3, 0.12], [0.6, 0.085], [0.75, 0.1]])],
    foot: [through([[0.4, 0.6], [0.54, 0.62], [0.66, 0.595], [0.72, 0.58], [0.8, 0.53], [0.9, 0.5]]), through([[0.5, 0.09], [0.7, 0.095], [0.85, 0.11]])],
  },
  'light-over': {
    top: [() => 0.135, () => 0.06],
    foot: [() => 0.485, () => 0.085],
  },
};

for (const [name, { left, top, foot }] of Object.entries(LIGHTS)) {
  const mask = Buffer.alloc(W * H * 4, 255);
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const [x, y] = [i / W, j / H];
      const free = 1 - HIM(x, y);
      const way = mix(0.18, 1, free) * WANDER;
      const [dx, dy] = [wander(x, y, 3) * way, wander(x, y, 11) * way];
      let light = 1;
      if (left) light *= smooth(left[0](y) - left[1](y), left[0](y) + left[1](y), x + dx);
      light *= smooth(top[0](x) - top[1](x), top[0](x) + top[1](x), y + dy);
      light *= 1 - smooth(foot[0](x) - foot[1](x), foot[0](x) + foot[1](x), y + dy * 0.8);
      const at = j * W + i;
      const dark = Math.max(-1, Math.min(1, (round[at] - photo[at]) / 46));
      light = Math.min(1, Math.max(0, light + dark * HOLD * free * light * (1 - light) * 1.6));
      mask[at * 4 + 3] = Math.round(light * 255);
    }
  }
  const { size } = await sharp(mask, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 40, alphaQuality: 88, effort: 6 }).toFile(fileURLToPath(new URL(`../${name}.webp`, import.meta.url)));
  console.log(name, Math.round(size / 1024), 'KB');
}
