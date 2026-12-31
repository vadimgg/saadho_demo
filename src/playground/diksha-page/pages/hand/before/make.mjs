/*
  Makes before.webp: the part of glimpse-offering (assets/photos/glimpses/offering.jpg) that the gold falls through, as it was before it fell. The hand,
  the stone and the serpent are the photograph's own; only what the gold covers is painted in, out of what lies round it, as calmly as the dark there is.
  HandScene.jsx says where it lies. From the root of the repository: node src/playground/diksha-page/pages/hand/before/make.mjs
*/
import sharp from 'sharp';

const PHOTO = 'assets/photos/glimpses/offering.jpg';
const OUT = new URL('./before.webp', import.meta.url).pathname;
// The part, px. of the photograph (GOLD in HandScene.jsx)
const PART = { left: 720, top: 640, width: 700, height: 1180 };
// It is painted at a quarter of its size: there is nothing sharp in it
const STEP = 4;
const ROUNDS = 500;

// Where the gold hangs, px. of the part, [down, from, to]: at the fingers its two streams, then all of it. At its right the serpent stands before it
const STREAMS = [
  [[60, 322, 344], [84, 308, 352], [119, 286, 352]],
  [[92, 410, 434], [119, 402, 446]],
  [[118, 286, 452], [170, 258, 486], [260, 226, 528], [360, 178, 582], [450, 140, 612], [466, 134, 636], [482, 130, 606], [500, 128, 580], [540, 122, 537], [600, 116, 514],
    [650, 112, 509], [700, 110, 517], [760, 110, 530], [830, 112, 542], [900, 118, 545], [1000, 140, 547], [1180, 200, 560]],
];
const within = (stream, x, y) => {
  const i = stream.findIndex(([at]) => at > y);
  if (i < 1) return false;
  const [a, b] = [stream[i - 1], stream[i]];
  const t = (y - a[0]) / (b[0] - a[0]);
  return x > a[1] + (b[1] - a[1]) * t && x < a[2] + (b[2] - a[2]) * t;
};
// What lies behind it: the night, further down the dim ground, and a marigold out of focus
const NIGHT = [[0, [7, 4, 1]], [430, [11, 6, 2]], [640, [34, 19, 8]], [800, [62, 44, 30]], [1180, [96, 72, 44]]];
const behind = (x, y) => {
  const i = Math.max(1, NIGHT.findIndex(([at]) => at > y));
  const [a, b] = [NIGHT[i - 1], NIGHT[i]];
  const t = (y - a[0]) / (b[0] - a[0]);
  const far = Math.hypot((x - 236) / 100, (y - 700) / 74);
  const flower = 0.85 * (1 - Math.min(1, Math.max(0, (far - 0.72) / 0.5))) ** 1.5;
  return [208, 92, 6].map((c, k) => (a[1][k] + (b[1][k] - a[1][k]) * t) * (1 - flower) + c * flower);
};
// How far what stands beside it is seen in it: less is further
const HOLD = 0.012;

const { width, height } = PART;
const own = await sharp(PHOTO).extract(PART).removeAlpha().raw().toBuffer();

const w = width / STEP;
const h = height / STEP;
const small = Float32Array.from(await sharp(PHOTO).extract(PART).removeAlpha().resize(w, h, { kernel: 'cubic' }).raw().toBuffer());
const open = new Uint8Array(w * h);
for (let y = 0; y < h - 1; y++) for (let x = 1; x < w - 1; x++) open[y * w + x] = STREAMS.some((stream) => within(stream, x * STEP, y * STEP)) ? 1 : 0;
// The fingers and the serpent stand before it, and nothing of them runs into it
const before = (i) => !open[i] && (i < (w * 124) / STEP || (i % w > 400 / STEP && i > (w * 456) / STEP) || i > w * (h - 3));

// What the gold covers takes the mean of its neighbours and of what lies behind it, again and again, until it lies calm between its edges
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open[y * w + x]) small.set(behind(x * STEP, y * STEP), (y * w + x) * 3);
for (let round = 0; round < ROUNDS; round++) {
  for (let i = w; i < w * (h - 1); i++) {
    if (!open[i]) continue;
    const beside = [i - 1, i + 1, i - w, i + w].filter((n) => !before(n));
    const own = behind((i % w) * STEP, Math.floor(i / w) * STEP);
    for (let c = 0; c < 3; c++) {
      const mean = beside.reduce((sum, n) => sum + small[n * 3 + c], 0) / beside.length;
      small[i * 3 + c] = mean * (1 - HOLD) + own[c] * HOLD;
    }
  }
}
// …and under its own edge the small picture goes on, so that nothing of what stands before it is drawn in
for (let turn = 0; turn < 3; turn++) {
  const was = open.slice();
  for (let i = w; i < w * (h - 1); i++) {
    if (was[i] || !before(i)) continue;
    const beside = [i - 1, i + 1, i - w, i + w].filter((n) => was[n]);
    if (!beside.length) continue;
    for (let c = 0; c < 3; c++) small[i * 3 + c] = beside.reduce((sum, n) => sum + small[n * 3 + c], 0) / beside.length;
    open[i] = 2;
  }
  // (only the picture grows: where it is laid is said below)
}

const calm = await sharp(Buffer.from(Uint8ClampedArray.from(small)), { raw: { width: w, height: h, channels: 3 } }).resize(width, height, { kernel: 'cubic' }).raw().toBuffer();
const laid = Buffer.alloc(width * height);
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) laid[y * width + x] = STREAMS.some((stream) => within(stream, x, y)) ? 255 : 0;
const mask = await sharp(laid, { raw: { width, height, channels: 1 } }).blur(2.4).extractChannel(0).raw().toBuffer();

// Round the gold a few specks of it hang in the dark: there the photograph's own, without what is brighter than what lies round it
const quiet = await sharp(PHOTO).extract(PART).removeAlpha().median(15).raw().toBuffer();
const out = Buffer.alloc(own.length);
// The camera's grain, the same at every run
let seed = 7;
const grain = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 5;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const m = mask[i] / 255;
    const g = grain();
    // …left of the gold and under the hand
    const specks = Math.min(1, Math.max(0, (250 - x) / 60)) * Math.min(1, Math.max(0, (x - 78) / 30)) * Math.min(1, Math.max(0, (y - 130) / 60)) * Math.min(1, Math.max(0, (600 - y) / 60));
    for (let c = 0; c < 3; c++) {
      const k = i * 3 + c;
      const round = own[k] + (Math.min(own[k], quiet[k] + 4) - own[k]) * specks;
      out[k] = Math.max(0, Math.min(255, Math.round(round * (1 - m) + (calm[k] + g) * m)));
    }
  }
}
await sharp(out, { raw: { width, height, channels: 3 } }).webp({ quality: 84 }).toFile(OUT);
