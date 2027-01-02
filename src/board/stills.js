/*
  The small pictures of the components: one photograph of each version, in tasks/stills/<piece>/<version>.jpg of the main copy (the board's
  `Still` shows them, README.md, "Small pictures"). They are not in git.

    node src/board/stills.js                    those components whose folder is newer than their pictures, and any version that has none
    node src/board/stills.js play-button …      every version of the components named
    node src/board/stills.js --all              every version of every component
         --at http://localhost:5170             the dev server to use. Without it, the one on 5170 if it runs, else one of its own, stopped again at the end

  Each is taken of /board/still/<piece>/<version> (address.js), four at once, and only once it says that it is ready. One that can't be taken keeps
  its old picture and is named at the end; the others still come. A picture is written beside its place and moved into it, so that none is seen half
  made. A version that is gone has its picture moved to tasks/stills-gone/, never deleted.

  How a thing stands in its picture (`framing`): the whole of it, as large as the picture holds; a small thing nearer. Only where the whole would
  be a thin strip (a very tall thing, a very wide one) it is taken from nearer, as one begins to read it: its top, its left.

  A whole page (`isWholePage`, playground/tools/look.js) is taken as it fills a window: at the part that is different in this version, some
  seconds after one has come there (`changes`, playground/tools/pieces.js), or from its top. Of a design that has variants there is one more at each
  part that is different in them, as it was: tasks/stills/diksha-page/ridge@what.jpg (`shotsOf`, playground/tools/ideas.js).
*/
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { tasksFolder } from '../tasks/server/folder.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const USUAL = 'http://localhost:5170';
/** What `make dev` runs on; the window a picture is taken in: the true size of the screens drawn in it, so as the board's frames have them. */
const WINDOW = { width: 1280, height: 800 };
/** A picture shows 480 by 300, taken at twice that so that it is sharp on a screen of two pixels to one (4 MB for 138, 1.7 at one to one). */
const SIZE = { width: 480, height: 300 };
const SHARPNESS = 2;
const QUALITY = 74;
/** What moves at the part of a whole page one comes to has so long to get going, s. */
const AFTER = 6;
/** At most this many at once. */
const AT_ONCE = 4;
/** How long a version has to come up, ms; and how long a server, which compiles the first time. */
const COMES_UP = 20000;
const STARTS = 90000;
const GONE = 'stills-gone';
const HALF = '.part';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const sayAs = (piece, version) => (version === 'own' ? `“${piece}”` : `“${piece}”, “${version}”`);

function asked(args) {
  const names = [];
  const said = { all: false, at: null, names };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--all') said.all = true;
    else if (args[i] === '--at') said.at = args[++i]?.replace(/\/$/, '');
    else if (args[i].startsWith('--')) throw new Error(`I don't know “${args[i]}”. There are --all and --at <address of the site>.`);
    else names.push(args[i]);
  }
  if (args.includes('--at') && !said.at) throw new Error('--at needs the address of the dev server, like http://localhost:5170');
  return said;
}

// ---------- The dev server ----------

const answers = (address) => fetch(`${address}/board/still/none/none`).then((r) => r.ok, () => false);

const freePort = () =>
  new Promise((done, fail) => {
    const probe = createServer().listen(0, () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
    probe.on('error', fail);
  });

/** The one given, the one that runs, or one of its own. Returns { address, stop() }. */
async function serverFor(at) {
  if (at) {
    if (!(await answers(at))) throw new Error(`Nothing answers at ${at}/board. Is the site running (make dev)?`);
    return { address: at, stop() {} };
  }
  if (await answers(USUAL)) return { address: USUAL, stop() {} };

  const port = await freePort();
  const address = `http://localhost:${port}`;
  // Astro puts a server into the background when nobody watches it, and says its process for this port: that one is stopped, and no other
  const child = spawn(process.execPath, [join(ROOT, 'node_modules/astro/bin/astro.mjs'), 'dev', '--port', String(port), '--ignore-lock'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  child.stdout.on('data', (chunk) => (said += chunk));
  child.stderr.on('data', (chunk) => (said += chunk));
  let isDead = false;
  child.on('exit', (code) => (isDead = code !== 0 && code !== null));
  const stop = () => {
    for (const pid of [Number(said.match(new RegExp(`localhost:${port} \\(pid (\\d+)`))?.[1]), child.pid]) {
      try {
        if (pid) process.kill(pid);
      } catch {
        // Already gone
      }
    }
  };
  process.once('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(130));
  const until = Date.now() + STARTS;
  while (Date.now() < until && !isDead) {
    if (await answers(address)) return { address, stop };
    await wait(500);
  }
  stop();
  throw new Error(`The dev server I started didn't come up${said ? `. It said:\n${said.trim().slice(-600)}` : '.'}`);
}

// ---------- In the browser ----------

/** Every version of every component, as the board counts them (cards.js): one that hasn't said its versions has one, called `own`. */
const versionsAsked = async () => {
  const [{ PIECES }, { isWholePage }, { shotsOf }] = await Promise.all(['pieces', 'look', 'ideas'].map((name) => import(`/src/playground/tools/${name}.js`)));
  return Object.values(PIECES).map((piece) => {
    const { name, versions } = piece;
    const pages = isWholePage(piece) && versions.length ? shotsOf(piece) : undefined;
    return { piece: name, versions: pages ? Object.keys(pages) : versions.length ? versions : ['own'], pages };
  });
};

/** What a frame says is wrong with its piece, or nothing. */
const wrongIn = () => document.querySelector('.alone__wrong, .stage__wrong')?.textContent?.replace(/^This piece can’t be shown:\s*/, '').trim().slice(0, 160) ?? '';

/**
 * How the thing stands in the picture. CloseUp (playground/tools) has set it to the whole, as large as the room holds, a small one up to two or three
 * times; here that is done by one rule, whatever the thing is, and nothing is listed:
 *   - small: it comes nearer, to three quarters of the room, up to four times;
 *   - else the whole, as large as the room holds;
 *   - but where that would leave a thin strip, and a crop gains at least a third in size, it is cut to the room from its top left, at true size
 *     at most, and never nearer than so that less than SEEN of it along either side is seen. A tall thing is a strip under THIN.tall of the picture's
 *     width: what lies below its top is more of the same. A wide thing is one only under THIN.wide of its height, for how it lies across is
 *     what one looks at in it.
 */
function framing({ LOOSE, NEAREST, THIN, SEEN, GAIN, INSET }) {
  const frame = document.querySelector('.close-up__frame');
  const cut = document.querySelector('.close-up__cut');
  const stage = document.querySelector('.close-up');
  const at = frame?.style.transform.match(/scale\(([\d.]+)\) translate\((-?[\d.]+)px, (-?[\d.]+)px\)/);
  if (!at) return;
  const [was, left, top] = [Number(at[1]), -at[2], -at[3]];
  const air = parseFloat(getComputedStyle(cut).paddingLeft) || 0;
  const [wide, tall] = [(cut.clientWidth - 2 * air) / was, (cut.clientHeight - 2 * air) / was];
  const [W, H] = [stage.clientWidth, stage.clientHeight];
  const room = { wide: W - 2 * INSET, tall: H - 2 * INSET };

  const fit = Math.min(room.wide / wide, room.tall / tall);
  let scale = fit > 1 ? Math.min(fit, NEAREST, Math.max(1, LOOSE * fit)) : fit;
  const near = Math.min(1, room.wide / (SEEN * wide), room.tall / (SEEN * tall));
  const isTall = room.tall / tall < room.wide / wide;
  const isThin = isTall ? (wide * scale) / W < THIN.tall : (tall * scale) / H < THIN.wide;
  const isCrop = scale < 1 && isThin && near >= GAIN * scale;
  if (isCrop) scale = near;
  if (!isCrop && Math.abs(scale - was) < 0.01) return;

  const [seenWide, seenTall] = isCrop ? [Math.min(wide, room.wide / scale), Math.min(tall, room.tall / scale)] : [wide, tall];
  const pad = isCrop ? 0 : air;
  Object.assign(cut.style, { width: `${seenWide * scale + 2 * pad}px`, height: `${seenTall * scale + 2 * pad}px`, overflow: 'hidden' });
  if (isCrop) Object.assign(cut.style, { padding: '0', margin: '0', mask: 'none' });
  frame.style.transform = `scale(${scale}) translate(${-left}px, ${-top}px)`;
}
const FRAMING = { LOOSE: 0.75, NEAREST: 4, THIN: { tall: 0.4, wide: 0.25 }, SEEN: 0.45, GAIN: 1.3, INSET: 12 };

// ---------- Which, and where ----------

/** The newest change in a folder, ms; 0 where there is none. */
function newestIn(folder) {
  if (!existsSync(folder)) return 0;
  return readdirSync(folder, { withFileTypes: true }).reduce((newest, entry) => {
    const path = join(folder, entry.name);
    return Math.max(newest, entry.isDirectory() ? newestIn(path) : statSync(path).mtimeMs);
  }, 0);
}

const pictureOf = (stills, piece, version) => join(stills, piece, `${version}.jpg`);

/** Those a run is for: [{ piece, version, page: of a whole page, where it is taken }]. */
function chosen({ names, all }, pieces, stills, notes) {
  const unknown = names.filter((name) => !pieces.some(({ piece }) => piece === name));
  unknown.forEach((name) => notes.push(`There is no component called “${name}”, so nothing was photographed for it.`));
  const own = names.length ? pieces.filter(({ piece }) => names.includes(piece)) : pieces;
  return own.flatMap(({ piece, versions, pages }) => {
    const dates = versions.map((version) => existsSync(pictureOf(stills, piece, version)) && statSync(pictureOf(stills, piece, version)).mtimeMs);
    const isOld = all || names.length || dates.includes(false) || newestIn(join(ROOT, 'src/playground', piece)) > Math.min(...dates);
    return isOld ? versions.map((version) => ({ piece, version, page: pages?.[version] })) : [];
  });
}

/** A picture whose version is no more is put in tasks/stills-gone/. `pieces`: those looked at, { piece, versions }. */
function putAside(stills, folder, pieces, moved) {
  for (const { piece, versions } of pieces) {
    if (!existsSync(join(stills, piece))) continue;
    for (const file of readdirSync(join(stills, piece)).filter((name) => name.endsWith('.jpg') && !versions.includes(name.slice(0, -4)))) {
      mkdirSync(join(folder, GONE, piece), { recursive: true });
      renameSync(join(stills, piece, file), join(folder, GONE, piece, file));
      moved.push(`${piece}/${file}`);
    }
  }
}

/** A component that is no more has its whole folder of pictures put aside. Only when every component was looked at. */
function putAsideWhole(stills, folder, pieces, moved) {
  if (!existsSync(stills)) return;
  const names = new Set(pieces.map(({ piece }) => piece));
  for (const entry of readdirSync(stills, { withFileTypes: true }).filter((one) => one.isDirectory() && !names.has(one.name))) {
    mkdirSync(join(folder, GONE, entry.name), { recursive: true });
    for (const file of readdirSync(join(stills, entry.name)).filter((name) => name.endsWith('.jpg'))) {
      renameSync(join(stills, entry.name, file), join(folder, GONE, entry.name, file));
      moved.push(`${entry.name}/${file}`);
    }
    if (!readdirSync(join(stills, entry.name)).length) rmdirSync(join(stills, entry.name));
  }
}

/** What was left half made by a run that was stopped: it never has the name of a picture, so none saw it. */
function sweep(stills) {
  if (!existsSync(stills)) return;
  for (const piece of readdirSync(stills, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const file of readdirSync(join(stills, piece.name)).filter((name) => name.endsWith(HALF))) unlinkSync(join(stills, piece.name, file));
  }
}

// ---------- The photographs ----------

/** A whole page at the part that is different in it: { version, places, after, down }, as `versionsAsked` tells. */
async function photographPage(page, address, { piece, page: { version, places, after = places.length ? AFTER : 1, down = 0 } }) {
  await page.goto(`${address}/playground/${encodeURIComponent(piece)}?${new URLSearchParams({ tools: 0, version })}`, { waitUntil: 'commit' });
  try {
    await page.waitForSelector('.stage__room > *, .alone__wrong', { timeout: COMES_UP });
  } catch {
    throw new Error(`it didn’t come up in ${COMES_UP / 1000} seconds`);
  }
  await page.evaluate(async ([at, further]) => {
    const [{ goTo, stands, topOf }, { settleAll }] = await Promise.all(['where', 'time'].map((name) => import(`/src/playground/tools/${name}.js`)));
    await document.fonts.ready;
    await settleAll();
    await stands(window);
    await goTo(window, topOf(window, at));
    window.scrollBy({ top: further * window.innerHeight, behavior: 'instant' });
  }, [places, down]);
  await page.waitForTimeout(after * 1000);
  const wrong = await page.evaluate(wrongIn);
  if (wrong) throw new Error(`it can’t be shown: ${wrong}`);
  // The window as it is, made small: as many pixels as the other pictures have
  return page.screenshot({ type: 'jpeg', quality: QUALITY });
}

/** One thing, large in its picture. Throws, in a sentence, what is the matter. */
async function photographThing(page, address, { piece, version }) {
  await page.goto(`${address}/board/still/${encodeURIComponent(piece)}/${encodeURIComponent(version)}`, { waitUntil: 'commit' });
  try {
    await page.waitForSelector('.close-up__frame[data-ready]', { timeout: COMES_UP });
  } catch {
    const inside = await (await page.$('.close-up__frame'))?.contentFrame();
    const wrong = inside && (await inside.evaluate(wrongIn).catch(() => ''));
    throw new Error(wrong ? `it can’t be shown: ${wrong}` : `it didn’t come up in ${COMES_UP / 1000} seconds`);
  }
  const inside = await (await page.$('.close-up__frame')).contentFrame();
  // Its words and its pictures, as far as they are in the window
  await inside.evaluate(async () => {
    await document.fonts.ready;
    const near = [...document.images].filter((image) => image.getBoundingClientRect().top < innerHeight);
    await Promise.race([Promise.all(near.map((image) => image.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 3000))]);
  });
  await page.waitForTimeout(500);
  const wrong = await inside.evaluate(wrongIn);
  if (wrong) throw new Error(`it can’t be shown: ${wrong}`);

  await page.evaluate(framing, FRAMING);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return page.locator('.still').screenshot({ type: 'jpeg', quality: QUALITY });
}

/** One version, and its picture in its place. */
async function photograph(pages, address, one, stills) {
  const { piece, version } = one;
  if (version.includes('/')) throw new Error('its name has a slash in it, which a file can’t have');
  const bytes = await (one.page ? photographPage(pages.whole, address, one) : photographThing(pages.thing, address, one));

  const file = pictureOf(stills, piece, version);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file + HALF, bytes);
  renameSync(file + HALF, file);
  return bytes.length;
}

async function run() {
  const said = asked(process.argv.slice(2));
  const folder = tasksFolder(ROOT);
  const stills = join(folder, 'stills');
  const notes = [];
  const server = await serverFor(said.at);
  const browser = await chromium.launch({ channel: 'chrome' });
  const began = Date.now();
  try {
    const context = await browser.newContext({ viewport: WINDOW, deviceScaleFactor: SHARPNESS });
    const wide = await browser.newContext({ viewport: WINDOW, deviceScaleFactor: (SIZE.width * SHARPNESS) / WINDOW.width });
    const first = await context.newPage();
    // A server that has just started may load the page again once it has found what it needs
    let pieces;
    for (const tries of [1, 2, 3, 4]) {
      try {
        await first.goto(`${server.address}/board/still/none/none`, { waitUntil: 'domcontentloaded' });
        pieces = await first.evaluate(versionsAsked);
        break;
      } catch (error) {
        if (tries === 4) throw error;
        await wait(1500);
      }
    }
    await first.close();

    sweep(stills);
    const moved = [];
    const queue = chosen(said, pieces, stills, notes);
    const failed = [];
    let bytes = 0;
    let made = 0;
    await Promise.all(
      Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
        const pages = { thing: await context.newPage(), whole: await wide.newPage() };
        while (queue.length) {
          const one = queue.shift();
          // Once more: a server that has just compiled it can be slow the first time
          for (const isLast of [false, true]) {
            try {
              const size = await photograph(pages, server.address, one, stills);
              bytes += size;
              made++;
              break;
            } catch (error) {
              if (isLast) failed.push(`${sayAs(one.piece, one.version)} couldn’t be photographed: ${error.message}. Its old picture stays${existsSync(pictureOf(stills, one.piece, one.version)) ? '' : ' (there is none)'}.`);
            }
          }
        }
        await Promise.all(Object.values(pages).map((page) => page.close()));
      }),
    );

    // Only what was looked at: with names, those components; else all
    const looked = said.names.length ? pieces.filter(({ piece }) => said.names.includes(piece)) : pieces;
    putAside(stills, folder, looked, moved);
    if (!said.names.length) putAsideWhole(stills, folder, pieces, moved);

    const seconds = Math.round((Date.now() - began) / 1000);
    if (made) console.log(`Photographed ${plural(made, 'version', 'versions')} in ${seconds} seconds, ${bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`}, into ${stills}`);
    else if (!failed.length && !notes.length) console.log('Nothing has changed since the pictures were taken. (node src/board/stills.js --all takes them all again.)');
    if (moved.length) console.log(`Moved out of the way, since they are gone: ${moved.join(', ')}. They are in ${join(folder, GONE)}.`);
    [...notes, ...failed].forEach((line) => console.log(line));
    process.exitCode = failed.length || notes.length ? 1 : 0;
  } finally {
    await browser.close();
    server.stop();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
