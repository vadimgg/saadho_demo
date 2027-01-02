/*
  The pictures of the page, out of the large ones that range.py lays in a folder: each 2880 and 1440 wide, and 2000 for a phone, where the range is 1000 wide and goes past the screen. AVIF.

    node src/playground/diksha-page/pages/ridge-true/paint/save.mjs <folder> [names]
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [folder, ...names] = process.argv.slice(2);
/** How finely each is saved (dark tones are lost first), and in which widths: the morning is the section's foot, which has no picture of its own for a phone */
const FINE = { night: [66, 2880, 2000, 1440], morning: [64, 2880, 1440], evening: [62, 2880, 2000, 1440], 'first-light': [62, 2880, 2000, 1440] };
for (const name of names.length ? names : Object.keys(FINE)) {
  const [quality, ...widths] = FINE[name];
  for (const width of widths) {
    const file = fileURLToPath(new URL(`../${name}-${width}.avif`, import.meta.url));
    const { size } = await sharp(`${folder}/${name}.png`).resize(width).avif({ quality, effort: 6 }).toFile(file);
    console.log(`${name}-${width}.avif`, `${(size / 1024).toFixed(0)} KB`);
  }
}
