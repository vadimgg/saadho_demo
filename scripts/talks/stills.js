import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { parse } from 'yaml';
import { best } from './stillPick.js';
import { qualityOf } from './stillPick.js';
import { CACHE, frame, seeFaces, smallFrames } from './stillsFrom.js';

/* A picture for each talk, from a still of the film itself, in assets/talks/:

     <slug>.avif          wide, 1280 x 720: a phone's whole width at 3x, and the laptop's large picture
     <slug>-square.avif   square, 360 x 360, cut around the face, for the rows

   Of YouTube's three frames the best is chosen (a face, no slide, not dark or blurred); a talk's file
   can say `still: 2` where that chose badly. A picture that is there is left alone, unless --again.
     node scripts/talks/stills.js [slug …] [--again] */

const OUT = 'assets/talks';
const WIDE = { width: 1280, height: 720 };
const SQUARE = 360;
const AVIF = { wide: { quality: 38, effort: 4 }, square: { quality: 46, effort: 4 } };

/** The big frame as a 16:9 picture: maxres, else the next size down with its black bars cut off. */
async function bigFrame(id, n) {
  for (const size of ['maxres', 'sd', 'hq']) {
    const bytes = await frame(id, size, n);
    if (!bytes) continue;
    const { width, height } = await sharp(bytes).metadata();
    // sd and hq are 4:3 with black bars above and below the 16:9 picture
    const tall = Math.round((width * 9) / 16);
    if (height > tall + 2) return { size, bytes: await sharp(bytes).extract({ left: 0, top: Math.round((height - tall) / 2), width, height: tall }).toBuffer() };
    return { size, bytes };
  }
  return null;
}

/** A square of the wide picture, with the face in its middle (the middle of the picture if no face). */
async function squareOf(wide, face) {
  const { width, height } = await sharp(wide).metadata();
  const middle = face ? (face[0] + face[2] / 2) * width : width / 2;
  const left = Math.round(Math.min(width - height, Math.max(0, middle - height / 2)));
  return sharp(wide).extract({ left, top: 0, width: height, height }).resize(SQUARE).avif(AVIF.square).toBuffer();
}

export async function run(argv) {
  const again = argv.includes('--again');
  const only = argv.filter((a) => !a.startsWith('--'));
  const talks = readdirSync('content/talks')
    .filter((f) => f.endsWith('.yaml') && (!only.length || only.includes(f.slice(0, -5))))
    .map((f) => ({ slug: f.slice(0, -5), ...parse(readFileSync(`content/talks/${f}`, 'utf8')) }));
  mkdirSync(OUT, { recursive: true });
  const todo = talks.filter((t) => again || !existsSync(`${OUT}/${t.slug}.avif`) || !existsSync(`${OUT}/${t.slug}-square.avif`));
  if (!todo.length) return console.log('Every talk has its pictures.');

  console.log(`Looking at the frames of ${todo.length} talks…`);
  await smallFrames(todo.map((t) => t.youtube));
  const seen = seeFaces(todo.map((t) => t.youtube));
  const log = [];
  for (const t of todo) {
    const frames = await Promise.all(seen[t.youtube].map(async (s) => ({ seen: s, quality: await qualityOf(readFileSync(`${CACHE}/${t.youtube}-${s.n}.jpg`)) })));
    const chosen = t.still ? frames.find((f) => f.seen.n === t.still) : best(frames);
    const big = await bigFrame(t.youtube, chosen.seen.n);
    if (!big) { log.push(`${t.slug}: no large frame`); continue; }
    const wide = await sharp(big.bytes).resize(WIDE.width, WIDE.height, { fit: 'cover' }).toBuffer();
    writeFileSync(`${OUT}/${t.slug}.avif`, await sharp(wide).avif(AVIF.wide).toBuffer());
    writeFileSync(`${OUT}/${t.slug}-square.avif`, await squareOf(wide, chosen.seen.face));
    log.push(`${t.slug}: frame ${chosen.seen.n}${t.still ? ' (asked for)' : ''}${big.size === 'maxres' ? '' : `, only ${big.size} size`}`);
  }
  console.log(log.join('\n'));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
