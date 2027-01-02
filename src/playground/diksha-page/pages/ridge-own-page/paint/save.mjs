/*
  The pictures of the page, out of the large ones that range.py and marks.py lay in a folder: each in two widths, for a screen of one and of two points, as avif.

    node src/playground/diksha-page/pages/ridge-own-page/paint/save.mjs <folder> [name …]
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [folder, ...names] = process.argv.slice(2);
/** Their widths, and how finely each is saved: pale tones and dark ones are lost first */
const PICTURES = {
  morning: [[2880, 1440], 54],
  evening: [[2880, 1440], 54],
  dark: [[3840, 2400], 54],
  light: [[3840, 2400], 56],
  dawn: [[2880, 1440], 56],
  day: [[2880, 1440], 56],
  'day-phone': [[1920, 1200], 56],
  'ash-1': [[760], 60],
  'ash-2': [[760], 60],
  'ash-3': [[760], 60],
};

for (const name of names.length ? names : Object.keys(PICTURES)) {
  const [widths, quality] = PICTURES[name];
  for (const width of widths) {
    const file = `${name}-${width}.avif`;
    const { size } = await sharp(`${folder}/${name}.png`).resize(width).avif({ quality, effort: 6, tune: 'iq' }).toFile(fileURLToPath(new URL(`../${file}`, import.meta.url)));
    console.log(file, `${(size / 1024).toFixed(0)} KB`);
  }
}
