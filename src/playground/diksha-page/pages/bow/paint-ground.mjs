/*
  Paints the ground at the end of the bow: bare earth in the last low light, on it a marigold and some of its petals. Every petal is a small curved sheet, lit, with its
  shadow. From this folder:
    node paint-ground.mjs ground.webp 1600 900 2
    node paint-ground.mjs ground-tall.webp 1000 1000 2 tall     for a phone
    node paint-ground.mjs petal-1.webp 128 96 4 1               a petal alone (1, 2, 3), for the window
  Beside each it leaves a …-seen.jpg, on the night's colour, to look at.
*/
import sharp from 'sharp';

const [,, out, W0 = '1000', H0 = '560', SS0 = '2'] = process.argv;
const SS = +SS0, W = W0 * SS, H = H0 * SS;
const rnd = ((a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(11);
const v3 = { sub: (a, b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross: (a, b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm: (a) => { const l = Math.hypot(...a) || 1; return [a[0]/l,a[1]/l,a[2]/l]; } };
// Camera: x right, y up, z away. Looking down at the ground as one whose head is low
const TALL = process.argv[6] === 'tall'; // for a phone: nearer, and as high as it is wide
const pitch = (process.argv[6] && !TALL ? 62 : 34) * Math.PI / 180, dist = process.argv[6] && !TALL ? 3.8 : 44, fov = (TALL ? 15 : 24) * Math.PI / 180;
const eye = [0, Math.sin(pitch) * dist, -Math.cos(pitch) * dist];
const fw = v3.norm([-eye[0], -eye[1], -eye[2]]), rt = [1, 0, 0], up = v3.cross(fw, rt);
const F = (W / 2) / Math.tan(fov / 2), CY = H * 0.5;
const project = (p) => { const d = v3.sub(p, eye); const z = v3.dot(d, fw); return [W / 2 + F * v3.dot(d, rt) / z, CY - F * v3.dot(d, up) / z, z]; };
// Light: low, from the left and a little behind, as an evening comes in at a door
const L = v3.norm([-0.72, 0.42, 0.42]); const SUN = [1.0, 0.70, 0.36]; const AMB = [0.050, 0.064, 0.082];
// noise
const perm = Array.from({ length: 512 }, () => Math.floor(rnd() * 256));
const g = (x, y) => perm[(perm[x & 255] + (y & 255)) & 511] / 255;
const sm = (t) => t * t * (3 - 2 * t);
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi); return (g(xi, yi) * (1-u) + g(xi+1, yi) * u) * (1-v) + (g(xi, yi+1) * (1-u) + g(xi+1, yi+1) * u) * v; };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f + i * 17, y * f + i * 9); a *= 0.5; f *= 2.03; } return s; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); const step = (a, b, x) => sm(clamp((x - a) / (b - a)));

const zbuf = new Float32Array(W * H).fill(1e9), col = new Float32Array(W * H * 3);
// Shadow on the ground, in the ground's own measure
const SG = 2000, SPAN = 44; const shadow = new Float32Array(SG * SG);
const toS = (x) => (x / SPAN + 0.5) * SG;
function tri(a, b, c, put) {
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.ceil(Math.max(a[0], b[0], c[0])), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.ceil(Math.max(a[1], b[1], c[1]));
  const d = (b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); if (Math.abs(d) < 1e-9) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const w0 = ((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d, w1 = ((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d, w2 = 1-w0-w1; if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue; put(x, y, w0, w1, w2); }
}
const pool = (x, z) => Math.exp(-(((x + 0.3) / (TALL ? 6.2 : 9.5)) ** 2 + ((z - 0.2) / 7.6) ** 2) * 1.7);

/** One petal: its foot at `at`, turned by `yaw`, lifted by `tilt`. */
function petal({ at, yaw, tilt = 0.08, roll = 0, len = 1, wid = 0.8, cup = 0.5, bend = 0.3, hue = 0, ao = 1, seed = 0, N = 34 }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
  const P = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const u = i / N, v = j / N * 2 - 1;
    const half = wid / 2 * (0.14 + 0.86 * Math.pow(u, 0.5)) * Math.sqrt(1 - Math.pow(u, 7) * 0.72);
    const tip = 1 - 0.10 * v * v - 0.055 * (0.5 + 0.5 * Math.cos(v * 7.5 + seed)) ;
    let a = u * len * tip, b = v * half;
    let h = cup * b * b / wid * 1.6 + bend * len * u * u * 0.42 - bend * 0.14 * len * Math.sin(Math.PI * u) + 0.05 * len * Math.sin(v * 4.2 + seed * 3) * u * u * u + 0.007 * len * Math.cos(v * 17) * Math.sqrt(u) * (1 - 0.3 * u);
    const b2 = b * cr - h * sr, h2 = b * sr + h * cr; b = b2; h = h2;
    const f = a * ct - h * st, y = a * st + h * ct;
    P.push([at[0] + f * sy + b * cy, at[1] + y, at[2] + f * cy - b * sy, u, v]);
  }
  const low = Math.min(...P.map((p) => p[1])); if (at[1] <= 0.02) P.forEach((p) => (p[1] += 0.03 - low));
  const at_ = (i, j) => P[i * (N + 1) + j];
  const NRM = P.map((_, k) => { const i = Math.floor(k / (N + 1)), j = k % (N + 1); const a = at_(Math.min(N, i + 1), j), b = at_(Math.max(0, i - 1), j), c = at_(i, Math.min(N, j + 1)), d = at_(i, Math.max(0, j - 1)); return v3.norm(v3.cross(v3.sub(a, b), v3.sub(c, d))); });
  const S = P.map(project), G = P.map((p) => { const t = p[1] / L[1]; return [toS(p[0] - L[0] * t), toS(p[2] - L[2] * t), p[1]]; });
  const face = (k0, k1, k2) => {
    tri(G[k0], G[k1], G[k2], (x, y) => { if (x < SG && y < SG) shadow[y * SG + x] = 1; });
    tri(S[k0], S[k1], S[k2], (x, y, a, b, c) => {
      if (x >= W || y >= H) return; const z = a * S[k0][2] + b * S[k1][2] + c * S[k2][2], q = y * W + x; if (z >= zbuf[q]) return; zbuf[q] = z;
      const mix = (s, i) => a * s[k0][i] + b * s[k1][i] + c * s[k2][i]; let n = v3.norm([mix(NRM, 0), mix(NRM, 1), mix(NRM, 2)]);
      const p = [mix(P, 0), mix(P, 1), mix(P, 2)], u = mix(P, 3), v = mix(P, 4), view = v3.norm(v3.sub(eye, p)); if (v3.dot(n, view) < 0) n = [-n[0], -n[1], -n[2]];
      const nl = v3.dot(n, L), lit = Math.max(0, nl) * 0.95 + Math.max(0, -nl) * 0.5 + 0.06, hv = v3.norm([L[0]+view[0], L[1]+view[1], L[2]+view[2]]), spec = Math.pow(Math.max(0, v3.dot(n, hv)), 22) * 0.16;
      const e = Math.pow(Math.abs(v), 3) * 0.35 + step(0.72, 1, u) * 0.4, vein = 0.93 + 0.07 * Math.cos(v * 26 + Math.sin(u * 5) * 0.7), t = clamp(0.18 + 0.62 * u + e * 0.5 + hue);
      const base = [0.92 + 0.08 * t, 0.10 + 0.34 * t * t + 0.06 * t, 0.006 + 0.02 * t], occ = ao * (0.42 + 0.58 * step(0, 0.75, u)), m = pool(p[0], p[2]) * 1.9 + 0.05;
      for (let i = 0; i < 3; i++) col[q * 3 + i] = base[i] * vein * occ * (SUN[i] ** 0.45 * lit * m + AMB[i] * (i ? 0.5 : 1.6)) + SUN[i] * spec * m * occ;
    });
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i * (N + 1) + j; face(k, k + 1, k + N + 1); face(k + 1, k + N + 2, k + N + 1); }
}
/** A whole marigold, lying a little on its side. */
function flower(x, z, r, lean = 0.25, seed = 1) {
  const rings = 8;
  for (let i = 0; i < rings; i++) { const t = i / (rings - 1), n = Math.round(15 - 8 * t); for (let k = 0; k < n; k++) { const yaw = (k + (i % 2) / 2) / n * Math.PI * 2 + rnd() * 0.25; const tilt = 0.12 + 1.25 * t + rnd() * 0.16 + lean * Math.cos(yaw - 2.4) * 0.5;
    petal({ at: [x + Math.sin(yaw) * r * 0.14 * (1 - t), r * (0.24 + 0.16 * t), z + Math.cos(yaw) * r * 0.14 * (1 - t)], yaw, tilt, len: r * (1 - 0.34 * t) * (0.92 + rnd() * 0.16), wid: r * (0.56 - 0.12 * t), cup: 0.5, bend: -0.25 + 0.5 * t, hue: -0.1 + rnd() * 0.12 - 0.12 * t, ao: 0.95 - 0.35 * t, seed: seed + k * 1.7 + i, N: 20 }); } }
}
const ONE = TALL ? undefined : process.argv[6]; // a petal alone, for the window: its number
const LIE = [[3.4, 2.4, 2.1, .9], [4.6, -1.7, 0.4, .4], [7.4, -2.5, 1.2, .7], [3.0, -2.9, 2.7, .3], [5.6, 3.6, 1.0, .6], [5.9, -3.6, 2.9, .3],
  [-4.4, -2.0, 0.9, .5], [-3.3, -2.9, 2.5, .2], [-1.9, -4.3, 1.7, .6], [-4.9, 3.9, .3, .5], [0.9, -4.9, 0.5, .2], [8.6, 1.9, 2.0, .4], [1.4, 4.6, 1.1, .7]];
if (!ONE) TALL ? flower(3.6, -2.9, 1.05, 0.35, 2) : flower(5.6, 0.3, 1.25, 0.35, 2);
const LIE_TALL = [[2.9, 2.2, 2.1, .9], [2.1, -4.6, 0.4, .4], [3.9, 0.2, 1.2, .7], [2.2, 4.1, 2.7, .3], [1.5, -5.8, 1.0, .6], [-4.1, -2.4, 0.9, .5], [-2.9, -4.6, 2.5, .2], [-3.7, 1.7, 1.7, .6], [-1.6, 4.9, .3, .5], [-0.6, -6.6, 1.3, .5], [-4.3, -5.6, 0.5, .2], [4.5, -5.0, 2.0, .4]];
(ONE ? [[0, 0, [0.75, 2.45, 1.95][ONE - 1], .35]] : TALL ? LIE_TALL : LIE).forEach(([x, z, yaw, c], i) => petal({ at: ONE ? [-Math.sin(yaw * 2.1) * 0.5, 0, -Math.cos(yaw * 2.1) * 0.5] : [x, 0, z], yaw: yaw * 2.1, tilt: 0.02 + rnd() * 0.08, roll: (rnd() - 0.5) * 0.5, len: 0.82 + rnd() * 0.3, wid: 0.84 + rnd() * 0.14, cup: 0.25 + c * 0.7, bend: 0.15 + 0.5 * rnd(), hue: rnd() * 0.5 - 0.2, seed: (ONE ?? 0) * 1.9 + i * 2.3, N: 60 }));

// The shadow grows soft
const soft = Float32Array.from(shadow); { const R = 5, t = new Float32Array(SG * SG); for (let k = 0; k < 2; k++) { for (let y = 0; y < SG; y++) { let s = 0; for (let x = -R; x < SG; x++) { s += (x + R < SG ? soft[y*SG+x+R] : 0) - (x - R - 1 >= 0 ? soft[y*SG+x-R-1] : 0); if (x >= 0) t[y*SG+x] = s / (2*R+1); } } for (let x = 0; x < SG; x++) { let s = 0; for (let y = -R; y < SG; y++) { s += (y + R < SG ? t[(y+R)*SG+x] : 0) - (y - R - 1 >= 0 ? t[(y-R-1)*SG+x] : 0); if (y >= 0) soft[y*SG+x] = s / (2*R+1); } } } }
// The earth: trodden clay, a little uneven, grazed by the light
const height = (x, z) => fbm(x * 0.35, z * 0.35, 3) * 0.55 + fbm(x * 1.3 + 9, z * 1.3, 3) * 0.07 + fbm(x * 8, z * 8 + 5, 3) * 0.022;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * W + x; if (zbuf[q] < 1e9) continue;
  const d = v3.norm([rt[0]*(x-W/2)/F + fw[0], up[1]*(CY-y)/F + fw[1], up[2]*(CY-y)/F + fw[2]]); if (d[1] >= -0.01) continue; const t = -eye[1] / d[1], gx = eye[0] + d[0]*t, gz = eye[2] + d[2]*t, e = 0.03, h = height(gx, gz);
  const n = v3.norm([-(height(gx+e, gz) - h) / e * 0.5, 1, -(height(gx, gz+e) - h) / e * 0.5]), sx = Math.floor(toS(gx)), sz = Math.floor(toS(gz)), sh = sx >= 0 && sz >= 0 && sx < SG && sz < SG ? soft[sz*SG+sx] : 0;
  const m = pool(gx, gz) * (0.72 + 0.56 * fbm(gx * 0.16 + 4, gz * 0.3, 2)), lit = Math.max(0, v3.dot(n, L)) * m * 1.75 * (1 - 0.9 * clamp(sh * 1.15)), tone = 0.85 + 0.3 * fbm(gx * 0.9, gz * 0.9 + 30, 4), base = [0.21, 0.145, 0.10];
  for (let i = 0; i < 3; i++) col[q*3+i] = base[i] * tone * (SUN[i] * lit * 1.35 + AMB[i] * 1.0); }
// Down to size, to the eye's measure, and away at its edges
const fade = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y*W+x, d = v3.norm([(x-W/2)/F + fw[0], up[1]*(CY-y)/F + fw[1], up[2]*(CY-y)/F + fw[2]]), t = -eye[1] / d[1]; fade[q] = zbuf[q] < 1e9 ? (ONE ? 1 : step(0.05, 0.3, pool(d[0]*t, eye[2]+d[2]*t))) : ONE ? 0 : step(0.02, 0.55, pool(d[0]*t, eye[2]+d[2]*t)); }
const w = +W0, h = +H0, px = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0]; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) for (let i = 0; i < 3; i++) { const c = col[((y*SS+a)*W + x*SS+b)*3+i]; s[i] += c / (1 + c * 0.25); } const o = (y * w + x) * 4; for (let i = 0; i < 3; i++) px[o+i] = Math.round(255 * clamp(Math.pow(s[i] / SS / SS * 1.15, 1 / 2.2) + (rnd() - 0.5) * 0.008));
  let f = 0; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) f += fade[(y*SS+a)*W + x*SS+b]; const ex = Math.abs(x / w * 2 - 1), ey = Math.abs(y / h * 2 - 1);
  px[o+3] = Math.round(255 * f / SS / SS * (ONE ? 1 : (1 - step(0.8, 1, ex)) * (1 - step(0.8, 1, ey)))); if (ONE && f) for (let i = 0; i < 3; i++) px[o+i] = Math.min(255, px[o+i] * SS * SS / f); }
const image = sharp(px, { raw: { width: w, height: h, channels: 4 } });
await image.clone().webp({ quality: 80, alphaQuality: 80, effort: 6 }).toFile(out);
await image.clone().flatten({ background: process.argv[6] && !TALL ? '#fff8ea' : '#172024' }).jpeg({ quality: 90 }).toFile(out.replace(/\.\w+$/, '-seen.jpg'));
