/*
  The moon's true face as it is seen from the earth, full, north up, in ivory: moon-face.webp beside this folder, and
  moon-face-large.webp, twice as fine, for a moon as wide as half the screen.

    node src/playground/diksha-page/given/parts/moon/paint/face.mjs <lroc_color_poles_8k.tif> <ldem_16_uint.tif>

  Both maps are NASA's CGI Moon Kit, https://svs.gsfc.nasa.gov/4720 (the colour and the height of the whole moon, from the Lunar Reconnaissance Orbiter), which are
  free for any use; credit: NASA's Scientific Visualization Studio. The side that faces us is laid on a ball; the sun stands a little to one side of us, as it
  does in any photograph of a full moon, so the craters near the edge have a breath of shade; and its edge is as uneven as the hills that make it. Only the colour
  is ours: how light the map is there, in the ivory the moon has through the earth's air.
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const [colours, heights] = process.argv.slice(2);
const SIZES = [['moon-face', 900, 80], ['moon-face-large', 1800, 74]];
const DISC = 0.47; // half the disc's width, of the picture's (moonLight.js has it too)
const FINE = 2; // drawn this much larger first
const RADIUS = 1737.4; // km
const SUN = [-0.17, 0.1, 0.98];
const HILLS = 1.5; // the relief, a little more than it is: the picture is small

// Dark seas, high land, the rays of the young craters
const INK = [[0, [134, 119, 98]], [0.3, [186, 170, 143]], [0.62, [240, 226, 196]], [1, [255, 250, 234]]];

const read = async (file) => {
  const { data, info } = await sharp(file, { limitInputPixels: false }).greyscale().raw({ depth: 'ushort' }).toBuffer({ resolveWithObject: true });
  return { w: info.width, h: info.height, c: info.channels, data: new Uint16Array(data.buffer, data.byteOffset, data.length / 2) };
};
const [map, land] = await Promise.all([read(colours), read(heights)]);

/** What a map says at a place, between its points. */
function at({ w, h, c, data }, lon, lat) {
  const x = (lon / (2 * Math.PI) + 0.5) * w - 0.5, y = Math.min(h - 1.001, Math.max(0, (0.5 - lat / Math.PI) * h - 0.5));
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const p = (a, b) => data[(Math.min(h - 1, b) * w + ((a % w) + w) % w) * c];
  return (p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - g) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * g;
}
const km = (lon, lat) => at(land, lon, lat) * 0.0005; // the map counts half metres
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ink = (v) => {
  const i = Math.max(1, INK.findIndex(([to]) => v <= to));
  const [a, from] = INK[i - 1], [b, to] = INK[i], t = (v - a) / (b - a);
  return from.map((c, k) => c + (to[k] - c) * t);
};

// What the map calls dark and light on this side
const all = [];
for (let lat = -1.3; lat < 1.3; lat += 0.02) for (let lon = -1.3; lon < 1.3; lon += 0.02) all.push(at(map, lon, lat));
all.sort((a, b) => a - b);
const low = all[Math.floor(all.length * 0.01)], high = all[Math.floor(all.length * 0.995)];
let mean = 0; // how high the edge lies, all round
for (let i = 0; i < 360; i++) mean += km(i < 180 ? Math.PI / 2 : -Math.PI / 2, ((i % 180) - 89.5) * (Math.PI / 180)) / 360;

const STEP = Math.PI / 2880;
for (const [name, size, quality] of SIZES) {
  const file = fileURLToPath(new URL(`../${name}.webp`, import.meta.url));
  const N = size * FINE;
  const out = Buffer.alloc(N * N * 4);
  for (let py = 0; py < N; py++) {
    for (let px = 0; px < N; px++) {
      const X = (px + 0.5 - N / 2) / (N * DISC), Y = -(py + 0.5 - N / 2) / (N * DISC);
      const r = Math.hypot(X, Y);
      if (r > 1.05) continue;
      // The hills on its edge
      const edge = 1 + (km(X > 0 ? Math.PI / 2 : -Math.PI / 2, Math.asin(Math.min(1, Math.max(-1, Y / r)))) - mean) / RADIUS;
      const k = Math.min(1, 0.9995 / (r / edge)) / edge;
      const x = X * k, y = Y * k, z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const lat = Math.asin(y), lon = Math.atan2(x, z);

      const cos = Math.max(0.12, Math.cos(lat));
      const east = ((km(lon + STEP, lat) - km(lon - STEP, lat)) / (2 * STEP * cos * RADIUS)) * HILLS;
      const north = ((km(lon, lat + STEP) - km(lon, lat - STEP)) / (2 * STEP * RADIUS)) * HILLS;
      const E = [Math.cos(lon), 0, -Math.sin(lon)], No = [-Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon)];
      const n = [x, y, z].map((c, i) => c - east * E[i] - north * No[i]);
      const long = Math.hypot(...n);
      const flat = x * SUN[0] + y * SUN[1] + z * SUN[2];
      const lit = (n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) / long;
      // Dust gives light back to where it came from: a full moon is as bright at its edge as in its middle. Only what leans from the sun is darker
      const shade = Math.min(1.18, Math.max(0.5, 1 + (lit - flat) * 1.15)) * (0.9 + 0.1 * smooth(0, 0.5, flat));

      const v = Math.min(1, Math.max(0, (at(map, lon, lat) - low) / (high - low)));
      const colour = ink(Math.min(1, v ** 0.92 * shade));
      const i = (py * N + px) * 4;
      for (let c = 0; c < 3; c++) out[i + c] = colour[c];
      out[i + 3] = 255 * (1 - smooth(edge - 0.001, edge + 0.002, r));
    }
  }
  // The colour goes on past the edge, so the light has no dark rim to catch
  for (let i = 0; i < out.length; i += 4) if (!out[i + 3] && !out[i]) out.set([190, 176, 148], i);
  await sharp(out, { raw: { width: N, height: N, channels: 4 } }).resize(size).webp({ quality, alphaQuality: 90 }).toFile(file);
  console.log(file);
}
