/*
  Paints the moon's face, all of it lit, in washes of watercolour: assets/paintings/moon-face.webp. How the light falls on it is not in it: that is moonLight.js,
  so one face serves every phase, and the moon that wanes on the page is always this one.

    node src/playground/diksha-page/pages/moon/paint/face.mjs

  As a painter does it: ivory paper; a thin ochre wash over all of it, uneven; then the seas, where they are on the true moon, in two glazes of umber and violet, the second
  smaller. Where a glaze dried hard it is darker at its rim, for the water carried the pigment there; it settles in the paper's tooth. The high land is dabbed in with what was left on the brush. Last, the bright young craters are lifted out with a dry brush.
*/
import sharp from 'sharp';

const SIZE = 1200;
const RADIUS = 0.47; // of the picture's width: the disc nearly fills it
const OUT = 'assets/paintings/moon-face.webp';

/* ---------- Noise ---------- */

let seed = 11;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const GRID = 512;
const grid = Float32Array.from({ length: GRID * GRID }, random);
const at = (x, y) => grid[(((y % GRID) + GRID) % GRID) * GRID + (((x % GRID) + GRID) % GRID)];
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const f = x - i, g = y - j;
  const u = f * f * f * (f * (6 * f - 15) + 10), v = g * g * g * (g * (6 * g - 15) + 10);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
/** Between -1 and 1, about 0. */
function cloud(x, y, octaves = 5, keep = 0.5) {
  let sum = 0, size = 1, all = 0;
  for (let o = 0; o < octaves; o++) {
    sum += size * (noise(x, y) * 2 - 1);
    all += size;
    size *= keep;
    [x, y] = [x * 1.62 - y * 1.21 + 31.7, x * 1.21 + y * 1.62 + 11.3];
  }
  return sum / all;
}
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- The seas, as they lie on the moon: across, down, half as wide, half as high, how dark ---------- */

const SEAS = [
  [-0.66, -0.12, 0.24, 0.46, 0.86], // Procellarum
  [-0.28, -0.5, 0.33, 0.27, 1], // Imbrium
  [0.24, -0.43, 0.2, 0.18, 1], // Serenitatis
  [0.41, -0.12, 0.27, 0.2, 1.06], // Tranquillitatis
  [0.79, -0.29, 0.1, 0.13, 1], // Crisium
  [0.72, 0.1, 0.13, 0.22, 0.86], // Fecunditatis
  [0.52, 0.27, 0.11, 0.11, 0.86], // Nectaris
  [-0.2, 0.36, 0.24, 0.18, 0.86], // Nubium
  [-0.59, 0.4, 0.12, 0.13, 0.96], // Humorum
  [-0.34, 0.06, 0.24, 0.17, 0.8], // Insularum
  [-0.02, -0.83, 0.5, 0.05, 0.62], // Frigoris
  [0.05, -0.2, 0.12, 0.09, 0.66], // Vaporum
];
/** How deep in a sea: about 1 at its heart, 0 far from all. */
function sea(x, y) {
  let dry = 1;
  for (const [sx, sy, w, h, dark] of SEAS) {
    const d = ((x - sx) / w) ** 2 + ((y - sy) / h) ** 2;
    dry *= 1 - Math.min(0.97, dark * Math.exp(-d * 0.95));
  }
  return 1 - dry;
}

/** The young craters, and how far their rays go. */
const CRATERS = [
  [-0.12, 0.68, 0.05, 0.95, 1], // Tycho
  [-0.33, -0.16, 0.042, 0.24, 0.8], // Copernicus
  [-0.6, -0.14, 0.028, 0.15, 0.7], // Kepler
  [-0.68, -0.4, 0.026, 0.1, 0.95], // Aristarchus
  [0.66, -0.2, 0.02, 0.13, 0.5], // Proclus
  [0.6, 0.4, 0.024, 0.14, 0.35],
];
function lifted(x, y) {
  let light = 0;
  for (const [cx, cy, r, reach, much] of CRATERS) {
    const dx = x - cx + cloud(x * 9, y * 9, 3) * 0.012, dy = y - cy + cloud(x * 9 + 40, y * 9, 3) * 0.012;
    const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    light += much * 0.8 * Math.exp(-((d / r) ** 2));
    const ray = smooth(0.08, 0.62, cloud(Math.cos(a) * 3.4 + cx * 50, Math.sin(a) * 3.4 + cy * 50, 3, 0.6));
    const broken = 0.55 + 0.45 * cloud(x * 11, y * 11, 4);
    light += much * 0.62 * ray * broken * Math.exp(-d / (reach * 0.42)) * smooth(r * 0.5, r * 2.2, d);
  }
  return light;
}

/* ---------- Pigments: what each takes from the light, red, green, blue ---------- */

const PAPER = [255, 246, 222];
const OCHRE = [0.1, 0.26, 0.62];
const UMBER = [0.4, 0.62, 0.86];
const VIOLET = [0.8, 0.78, 0.5];

/** A glaze: how much pigment lies where its field is `deep`, from `edge` on; more of it along the rim, where it dried with one (`rim`). */
const glaze = (deep, edge, soft, rim) => smooth(edge - soft, edge + soft, deep) + rim * Math.exp(-(((deep - edge - soft * 0.7) / (soft * 0.6)) ** 2));

const data = Buffer.alloc(SIZE * SIZE * 4);
for (let py = 0; py < SIZE; py++) {
  for (let px = 0; px < SIZE; px++) {
    const x = (px + 0.5 - SIZE / 2) / (SIZE * RADIUS), y = (py + 0.5 - SIZE / 2) / (SIZE * RADIUS);
    // The hand is not a compass
    const r = Math.hypot(x, y) * (1 + 0.006 * cloud(x * 2.2, y * 2.2, 3) + 0.003 * cloud(x * 14, y * 14, 3));
    if (r > 1.05) continue;

    // The water has its own way: the seas' shores wander, and fray
    const wx = x + 0.15 * cloud(x * 2.1 + 7, y * 2.1, 5) + 0.05 * cloud(x * 8, y * 8 + 5, 5, 0.62);
    const wy = y + 0.15 * cloud(x * 2.1, y * 2.1 + 19, 5) + 0.05 * cloud(x * 8 + 9, y * 8, 5, 0.62);
    const deep = sea(wx, wy) + 0.2 * cloud(x * 4.2 + 3.47, y * 4.2 + 1.61, 6, 0.6);

    const tooth = cloud(px / 2.6, py / 2.6, 3, 0.6); // the paper's
    const pool = cloud(x * 2.7 + 50.43, y * 2.7 + 8.31, 6, 0.58); // how a wash dries, in pools
    const settle = Math.max(0.2, 1 + 0.34 * tooth + 0.95 * pool);
    // Some shores dried hard, most ran out into the wet
    const hard = smooth(-0.05, 0.4, cloud(x * 1.9 + 23.57, y * 1.9 + 70.41, 3));

    const first = glaze(deep, 0.34, 0.2 - 0.1 * hard, 0.3 * hard);
    const second = glaze(deep + 0.12 * pool, 0.62, 0.2 - 0.12 * hard, 0.34 * hard);
    const hills = smooth(0.02, 0.5, cloud(x * 4.6 + 13, y * 4.6 + 33, 6, 0.62)) * (1 - smooth(0.2, 0.5, deep)); // the high land, dabbed
    const limb = Math.max(0, r) ** 6; // the brush goes round the edge once more

    const lift = lifted(x, y);
    const dry = Math.max(0.08, 1 - 0.95 * lift);
    const ochre = (0.13 + 0.14 * smooth(-0.3, 0.5, pool) + 0.12 * first + 0.18 * hills + 0.24 * limb + 0.05 * tooth) * (0.25 + 0.75 * dry);
    const umber = (0.15 * first + 0.09 * second + 0.13 * hills + 0.12 * limb) * settle * dry;
    const violet = (0.17 * first + 0.23 * second + 0.05 * hills) * settle * dry;

    const i = (py * SIZE + px) * 4;
    for (let c = 0; c < 3; c++) data[i + c] = PAPER[c] * Math.exp(-(ochre * OCHRE[c] + umber * UMBER[c] + violet * VIOLET[c]));
    data[i + 3] = 255 * (1 - smooth(0.985, 1.003, r));
  }
}
// The colour goes on a little past the disc's edge, so the light has no dark rim to catch
for (let i = 0; i < data.length; i += 4) if (!data[i + 3]) data.set([200, 176, 132], i);

await sharp(data, { raw: { width: SIZE, height: SIZE, channels: 4 } }).webp({ quality: 88, alphaQuality: 90 }).toFile(OUT);
console.log(OUT);
