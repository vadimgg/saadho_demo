/*
  Makes ash.webp: how much ash lies where, for the three strokes, one under another in one grey picture (white is much). It holds the hand: where the finger
  sets down, presses, runs dry and lifts, and what falls. The powder's grains are drawn by the page, as fine as the screen is (ashPainter.js).
  From the root of the repository: node src/playground/diksha-page/pages/mark/ash/make.mjs
*/
import sharp from 'sharp';

const OUT = new URL('./ash.webp', import.meta.url).pathname;
// One stroke's picture. ashPainter.js knows its shape, and where in it a stroke runs
const W = 1400, H = 300;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
const fbm = (x, y, s, n = 4) => { let a = 0, k = 0.5, t = 0; for (let o = 0; o < n; o++) { a += k * noise(x, y, s + o * 17); t += k; k *= 0.55; x = x * 2.03 + 3.1; y = y * 2.03 + 1.7; } return a / t; };
// Three strokes of one hand: nearly the same bow, never the same stroke
const STROKES = [
  { seed: 11, from: 0.052, to: 0.945, bow: 62, tilt: -9, half: 64, dry: 0.02, lean: 0.35 },
  { seed: 64, from: 0.022, to: 0.985, bow: 68, tilt: -2, half: 69, dry: -0.06, lean: -0.15 },
  { seed: 131, from: 0.07, to: 0.915, bow: 65, tilt: 5, half: 62, dry: 0.05, lean: 0.2 },
];
const field = Buffer.alloc(W * H * 3);
STROKES.forEach(({ seed, from, to, bow, tilt, half, dry, lean }, n) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = x / W, c = 2 * s - 1, t = (s - from) / (to - from);
    const mid = 118 + bow * (0.45 - c * c) + tilt * c + (noise(s * 3.2, 0, seed) - 0.5) * 9;
    // The ball of the finger sets down round, presses, and lifts: it touches less and less
    const tc = clamp(t);
    const press = mix(0.7, 1, step(0, 0.2, tc)) * mix(1, 0.62, step(0.45, 1, tc));
    const h = half * press * (0.93 + 0.14 * noise(s * 9, 4, seed + 3));
    const v = (y - mid) / h + lean * 0.12 * c;
    const wob = (fbm(x / 46, y / 20, seed + 5, 4) - 0.5) * mix(0.34, 0.8, step(0.3, 1, tc));
    const r = Math.abs(v) + wob;
    // Ends: round where it begins, torn where it lifts
    const inPx = (s - from) * W, outPx = (to - s) * W;
    const head = half * 1.5;
    const endR = inPx < head ? Math.hypot(Math.max(0, 1 - inPx / head), v) + wob * 0.8 : r;
    const body = 1 - step(mix(0.62, 0.5, tc), mix(1.12, 1.22, tc), Math.max(r, endR));
    const supply = (0.56 + 0.44 * Math.exp(-tc * 2.1)) * mix(1, 0.62, step(0.6, 1, tc)) * step(-10, 90, outPx);
    const clump = fbm(x / 90, y / 24, seed + 21, 4);
    const mottle = fbm(x / 15, y / 11, seed + 40, 3);
    const drift = y + (fbm(x / 260, y / 90, seed + 9, 2) - 0.5) * 40;
    const ridge = 0.6 * noise(x / 210, drift / 4.6, seed + 61) + 0.4 * noise(x / 120, drift / 2.3, seed + 62);
    // The fine lines of the skin, which the ash passes over
    const cr = (a, k) => 1 - step(0, 0.09, Math.abs(noise((x * Math.cos(a) + y * Math.sin(a)) / 34, (y * Math.cos(a) - x * Math.sin(a)) / 9, seed + k) - 0.5));
    const crease = Math.max(cr(0.55, 71), cr(-0.7, 72));
    const d = clamp(tc * 0.95 + dry);
    const hold = mix(0.5 * mottle + 0.5 * clump, 0.3 * mottle + 0.32 * clump + 0.38 * ridge, step(0.1, 0.8, d));
    const th = mix(-0.06, 0.54, step(-0.05, 1.05, d));
    const kept = step(th - 0.17, th + 0.17, hold);
    const rim = Math.exp(-(((Math.abs(v) - 0.84) / 0.13) ** 2)) * 0.26 * (1 - 0.7 * tc);
    const heap = 0.3 * Math.exp(-(((inPx - 70) / 80) ** 2)) * step(0.3, 0.7, clump);
    let q = body * kept * supply * (0.66 + 0.7 * (clump - 0.5) + 0.3 * (mottle - 0.5) + 0.26 * (ridge - 0.5) + rim + heap) * (1 - 0.05 * crease);
    // What fell: under the stroke, most where it was thickest, in drifts, thinning as it goes down; and a breath of it all round
    const along = step(-0.03, 0.08, t) * (1 - step(0.72, 1.02, t));
    const below = (y - mid) / h - 0.8;
    const veil = fbm(x / 70 + y / 160, y / 90 - x / 300, seed + 90, 5);
    if (below > 0) q = Math.max(q, along * (0.42 - 0.2 * tc) * Math.exp(-below * mix(1.25, 2.1, noise(s * 11, 2, seed + 91))) * step(0.3, 0.72, veil));
    q = Math.max(q, along * 0.17 * Math.exp(-Math.max(0, Math.abs(v) - 0.85) * 4.2) * step(0.25, 0.7, veil));
    q *= step(0, 26, y) * step(0, 60, H - y) * step(0, 12, x) * step(0, 20, W - x);
    field[(y + n * H) * W + x] = Math.round(255 * clamp(q));
  }
});
const grey = sharp(field, { raw: { width: W, height: H * 3, channels: 1 } });
await grey.webp({ quality: 72 }).toFile(OUT);
