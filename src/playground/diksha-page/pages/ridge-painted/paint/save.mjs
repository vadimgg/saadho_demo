/*
  The pictures of the page, out of the large ones that hours.py lays in a folder: each 2880, 2000 (a phone's, whose range is 1000 wide) and 1440 wide, avif.

    node src/playground/diksha-page/pages/ridge-painted/paint/save.mjs <folder> [names]
*/
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [folder, ...names] = process.argv.slice(2);
/** How finely each is saved: dark tones are lost first */
const FINE = { night: 58, mist: 52, morning: 46, evening: 52, 'first-light': 52, pillar: 56 };
for (const name of names.length ? names : Object.keys(FINE)) {
  const file = `${folder}/${name}.png`;
  if (!existsSync(file)) continue;
  for (const width of [2880, 2000, 1440]) {
    const { size } = await sharp(file).resize(width).avif({ quality: FINE[name], effort: 6, tune: 'iq' }).toFile(fileURLToPath(new URL(`../${name}-${width}.avif`, import.meta.url)));
    console.log(`${name}-${width}.avif`, `${(size / 1024).toFixed(0)} KB`);
  }
}
