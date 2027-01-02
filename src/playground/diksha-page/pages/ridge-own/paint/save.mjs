/*
  The pictures of the page, out of the large ones that night.py lays in a folder: the moon, the dark and the ash, each 2880 and 1440 wide (`tall`, a phone's: 1920 and 1200), avif; and when each point
  of the sheet is painted over, webp.

    node src/playground/diksha-page/pages/ridge-own/paint/save.mjs <folder> [wide tall]
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [folder, ...names] = process.argv.slice(2);
const WIDTHS = { wide: [2880, 1440], tall: [1920, 1200] };
/** How finely each is saved: dark tones are lost first */
const FINE = { moon: 60, dark: 58, ash: 60 };
const to = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url));
const say = (file, { size }) => console.log(file, `${(size / 1024).toFixed(0)} KB`);

for (const name of names.length ? names : Object.keys(WIDTHS)) {
  for (const width of WIDTHS[name]) {
    for (const [what, quality] of Object.entries(FINE)) {
      const file = `${name}-${what}-${width}.avif`;
      say(file, await sharp(`${folder}/${name}-${what}.png`).resize(width).avif({ quality, effort: 6, tune: 'iq' }).toFile(to(file)));
    }
  }
  const file = `${name}-when.webp`;
  say(file, await sharp(`${folder}/${name}-when.png`).resize(WIDTHS[name][1]).webp({ quality: 78, effort: 6 }).toFile(to(file)));
}
