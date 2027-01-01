/*
  The falling gold as a wide picture: falling-gold.webp beside this folder. The photograph (assets/photos/glimpses/offering.jpg) is upright; here it is cut from the fingers to the
  flowers, and stands so that the gold falls down the middle of the page. Where the photograph is black it is the page's night (--night-painted of `dusk`), which goes on to its left and
  right, so that it has no sides and no ground of its own. Nothing else in it is changed.

    node src/playground/diksha-page/pages/gold/paint/fall.mjs
*/
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../falling-gold.webp', import.meta.url));
const WIDE = 2400;
const PHOTO = 0.63; // the photograph's share of the width
const FALL = 0.648; // where in it the gold falls: that is the middle of the picture
const FROM = 0.205, TO = 0.875; // what is seen of its height
const NIGHT = [23, 32, 36];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const w = Math.round(WIDE * PHOTO);
const left = Math.round(WIDE * 0.5 - w * FALL);
const { data, info } = await sharp('assets/photos/glimpses/offering.jpg').resize({ width: w }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const top = Math.round(info.height * FROM), h = Math.round(info.height * (TO - FROM));
const out = Buffer.alloc(WIDE * h * 3);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < WIDE; x++) {
    const at = (x - left) / w;
    const seen = smooth(0, 0.3, at) * smooth(1, 0.77, at);
    const i = ((y + top) * w + Math.min(w - 1, Math.max(0, x - left))) * 3;
    // The lighter of the two, as light falls: softly where they are alike
    for (let c = 0; c < 3; c++) out[(y * WIDE + x) * 3 + c] = Math.round(Math.hypot(NIGHT[c], Math.max(0, data[i + c] * seen - NIGHT[c] * 0.3)));
  }
}
await sharp(out, { raw: { width: WIDE, height: h, channels: 3 } }).webp({ quality: 82 }).toFile(OUT);
console.log(OUT, WIDE, h);
