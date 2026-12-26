import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';

/* YouTube keeps three plain frames of every film, taken from the film itself (1, 2, 3), in
   several sizes: https://i.ytimg.com/vi/<id>/{mq,hq,sd,maxres}<n>.jpg. mq is 320x180, maxres 1280x720
   (not every film has one). The lettered thumbnail the owner's channel makes is never used. */

export const CACHE = 'node_modules/.cache/talks/stills';
const PAUSE_MS = 700;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Downloads one frame, unhurried; the bytes, or null if YouTube has none of that size. */
export async function frame(id, size, n) {
  const at = `${CACHE}/${id}-${size}${n}.jpg`;
  if (existsSync(at)) return readFileSync(at);
  mkdirSync(CACHE, { recursive: true });
  await sleep(PAUSE_MS);
  const response = await fetch(`https://i.ytimg.com/vi/${id}/${size}${n}.jpg`);
  if (!response.ok) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  // YouTube answers a missing large frame with a small grey one
  const { width } = await sharp(bytes).metadata();
  if (size === 'maxres' && width < 1000) return null;
  writeFileSync(at, bytes);
  return bytes;
}

/** The three small frames of each film, ready for seeing: <CACHE>/<id>-<n>.jpg (mq). */
export async function smallFrames(ids) {
  for (const id of ids) {
    for (const n of [1, 2, 3]) {
      const plain = `${CACHE}/${id}-${n}.jpg`;
      if (existsSync(plain)) continue;
      const bytes = await frame(id, 'mq', n);
      if (bytes) writeFileSync(plain, bytes);
    }
  }
}

/** { id: [{ n, faces, face, text }] } from macOS's Vision (scripts/talks/see-faces.jxa), kept in the cache. */
export function seeFaces(ids) {
  const file = `${CACHE}/seen.json`;
  const seen = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const todo = ids.filter((id) => !seen[id]);
  for (let i = 0; i < todo.length; i += 40) {
    const run = spawnSync('osascript', ['-l', 'JavaScript', new URL('see-faces.jxa', import.meta.url).pathname, CACHE, ...todo.slice(i, i + 40)], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (run.status !== 0) throw new Error(`Vision could not look at the frames (this needs a Mac): ${run.stderr}`);
    Object.assign(seen, JSON.parse(run.stdout));
  }
  if (todo.length) writeFileSync(file, JSON.stringify(seen));
  return seen;
}
