/*
  Thin clouds to pass before the moon in a clear sky: thin-clouds.webp beside this folder. Not a picture to be seen, but how thick the cloud is there: white thick, black none.

    node src/playground/diksha-page/given/parts/moon/paint/veils.mjs <1019350.jpg>

  Two ribbons of the same photograph's clouds (clouds.mjs; CC0), each turned level, thinning out at its ends and sides.
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../thin-clouds.webp', import.meta.url));
const W = 1200, H = 600;
const { data: photo, info } = await sharp(process.argv[2]).resize(2000).greyscale().blur(1).raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const light = (x, y) => {
  const i = Math.max(0, Math.min(w - 2, Math.floor(x))), j = Math.max(0, Math.min(h - 2, Math.floor(y))), f = x - i, g = y - j;
  const p = (a, b) => photo[(b * w + a) * c] / 255;
  return (p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - g) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * g;
};

/** A ribbon of cloud from `a` to `b` in the photograph (of 2000), `side` px to either side; here it lies level round `y`, from `x` on, `long` px, `wide` to either side. */
const ribbon = ({ a, b, side, x, y, long, wide, thin, thick, much }) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy);
  return (px, py) => {
    const t = (px - x) / long, s = (py - y) / wide;
    if (t < 0 || t > 1 || Math.abs(s) > 1) return 0;
    const v = light(a[0] + dx * t - (dy / l) * s * side, a[1] + dy * t + (dx / l) * s * side);
    // Its sides wander, as its own light does
    const ends = smooth(0, 0.3, t) * smooth(0, 0.35, 1 - t) * smooth(1, 0.7, Math.abs(s)) * smooth(1, 0.15, Math.abs(s) + (0.5 - v) * 0.35);
    return much * ends * smooth(thin, thick, v);
  };
};
const clouds = [
  ribbon({ a: [90, 650], b: [960, 1065], side: 120, x: 90, y: 372, long: 1020, wide: 118, thin: 0.16, thick: 0.95, much: 1 }),
  ribbon({ a: [640, 250], b: [1560, 560], side: 150, x: 260, y: 165, long: 940, wide: 110, thin: 0.3, thick: 0.95, much: 0.6 }),
];
const data = Buffer.alloc(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data[y * W + x] = Math.round(255 * (1 - clouds.reduce((clear, at) => clear * (1 - at(x, y)), 1)));
await sharp(data, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 82 }).toFile(OUT);
console.log(OUT);
