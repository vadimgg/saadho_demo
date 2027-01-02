import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync } from 'node:fs';
import { extname, join, parse } from 'node:path';
import { imageMetadata } from 'astro/assets/utils';
import { markdownToMdast } from 'satteri';
import { MOST_PICTURE, NO_PICTURE, TOO_LARGE } from '../pictureRules.js';
import { isPart, isTime, lastEntry, mustHaveHead, newFile, now, readForm, readLoosely, stateOf, STATES, Unreadable, withEntry, withLine, withListed, withoutLastEntry, withState, YOU } from './form.js';
import { treeOf } from './tree.js';
import { isFile, Refused, writingIn } from './writing.js';

/*
  The tasks on the disk: tasks/<name>.md, those put away in tasks/archive/, their pictures in tasks/pictures/, and pictures of ideas in
  tasks/references/; and the small pictures of components in tasks/stills/<piece>/<version>.jpg, which are only shown from here. All that
  the board can do to the tasks is here: `change` and `refer` take what is asked for apart, `begin`, `edit` and `hang` are for the
  command agents write with (board/card-file.js), and nothing else reaches a file. None is ever deleted, and a name is only ever one of those that are there.
*/

export const ARCHIVE = 'archive';
const PLAIN_NAME = /^[\p{L}\p{N}_-]+$/u;
const PLAIN_PICTURE = /^[\p{L}\p{N}_-][\p{L}\p{M}\p{N}._ -]*$/u;
const PICTURES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif' };
/** What a picture is called that comes from outside, by what its bytes are: never by what it says it is. */
const KINDS = { jpg: '.jpg', jpeg: '.jpg', png: '.png', webp: '.webp', avif: '.avif', gif: '.gif' };
const STILL = '.jpg';
/** One of a component's versions, 'button/tint', as the page names it. */
const VERSION = /^[\p{L}\p{N}_-]+\/[^/\p{Cc}\p{Zl}\p{Zp}]{1,120}$/u;
const REFERENCES = 'references';
/** No more in it than a browser can carry, however small it was packed. */
const MOST_DOTS = 80e6;
const MOST_WORDS = 8000;
const MOST_TITLE = 160;

/** isKnown(part): whether the site has such a part (parts.js) */
export function tasksIn(folder, { isKnown = isPart } = {}) {
  const archive = join(folder, ARCHIVE);
  const writing = writingIn(folder);
  const { write } = writing;
  const sizes = new Map();

  const filesIn = (dir) => (existsSync(dir) ? readdirSync(dir) : [])
    .filter((file) => file.endsWith('.md') && !file.startsWith('.') && file !== 'README.md' && isFile(join(dir, file)));

  /** Every file there is: { name, path, isArchived } */
  const places = () => [[folder, false], [archive, true]].flatMap(([dir, isArchived]) => filesIn(dir).map((file) => ({ name: file.slice(0, -3), path: join(dir, file), isArchived })));

  function placeOf(name) {
    const place = typeof name === 'string' && PLAIN_NAME.test(name) && places().find((one) => one.name === name);
    if (!place) throw new Refused('This task isn’t there any more.', 404);
    return place;
  }

  /** A picture as the page needs it, with its size, so that its place is kept before it comes. */
  async function pictureOf({ file, says }, dir) {
    const path = pathOfPicture(file, dir);
    if (!path) return { file, says, isMissing: true };
    const stamp = Math.round(statSync(path).mtimeMs);
    const key = `${path} ${stamp}`;
    if (!sizes.has(key)) sizes.set(key, await imageMetadata(readFileSync(path), file).then(({ width, height }) => ({ width, height }), () => null));
    const size = sizes.get(key);
    return size ? { file, says, stamp, ...size } : { file, says, isMissing: true };
  }

  function pathOfPicture(file, dir = 'pictures') {
    const path = join(folder, dir, file);
    return PLAIN_PICTURE.test(file) && PICTURES[extname(file).toLowerCase()] && isFile(path) ? path : null;
  }

  /** A task as the page gets it. One with a mistake in it says so, `wrong`, is called as its file is, and has all that could be read. */
  async function read({ name, path, isArchived }) {
    const { mistakes, title, area, changed, words, feedback, pictures, references, ...said } = readLoosely(readFileSync(path, 'utf8'), isKnown);
    if (!PLAIN_NAME.test(name)) mistakes.push('Its name can hold letters, figures and hyphens, and nothing else.');
    return {
      name,
      isArchived,
      ...(mistakes.length ? { title: name, wrong: mistakes.join(' ') } : { title, area, changed }),
      ...said,
      words: treeOf(markdownToMdast(words)),
      pictures: await Promise.all(pictures.map((one) => pictureOf(one))),
      references: await Promise.all(references.map((one) => pictureOf(one, REFERENCES))),
      // What you wrote is shown to the letter; what an agent writes is Markdown, as the task's own words are
      feedback: feedback.map((one) => (one.who === YOU ? one : { ...one, tree: treeOf(markdownToMdast(one.words)) })),
    };
  }

  /** All there is to show: { hasFolder, tasks } */
  async function all() {
    return { hasFolder: existsSync(folder), tasks: await Promise.all(places().map(read)) };
  }

  /** How many wait to be reviewed. */
  const waits = async () => (await all()).tasks.filter(({ state, isArchived, wrong }) => state === 'review' && !isArchived && !wrong).length;

  /** Nobody else writes meanwhile (writing.js). A file with a mistake in it is left as it is. */
  function alone(what) {
    return writing.alone(() => {
      try {
        return what();
      } catch (error) {
        if (error instanceof Unreadable) throw new Refused(`Its file has a mistake in it, so nothing can be written there. ${error.message}`, 409);
        throw error;
      }
    });
  }

  /** Changes a task's file as it is at this moment. */
  const rewrite = (path, how) => writing.rewrite(path, (source) => {
    mustHaveHead(source);
    return how(source);
  });

  function freeName(name) {
    const taken = new Set(places().map((one) => one.name));
    let free = name;
    for (let n = 2; taken.has(free); n += 1) free = `${name}-${n}`;
    return free;
  }

  /** Takes a file to another folder, never over one that is there. Returns its name. */
  function carry({ name, path }, dir) {
    mkdirSync(dir, { recursive: true });
    const called = existsSync(join(dir, `${name}.md`)) ? freeName(name) : name;
    renameSync(path, join(dir, `${called}.md`));
    return called;
  }

  /** To a state, or to the archive, where it keeps the one it had. */
  function put(place, to, when) {
    if (to === ARCHIVE) return place.isArchived ? place.name : carry(place, archive);
    rewrite(place.path, (source) => (stateOf(source) === to ? source : withState(source, to, isTime(when) ? when : undefined)));
    return place.isArchived ? carry(place, folder) : place.name;
  }

  /** Your words on a task. Sent twice, since the answer to the first was lost, they are written once. */
  const say = ({ path }, words, on = '') => rewrite(path, (source) => {
    const last = lastEntry(source);
    return last?.who === YOU && last.words === words && last.on === on ? source : withEntry(source, YOU, words, on);
  });

  const unsay = ({ path }, words) => rewrite(path, (source) => {
    const last = lastEntry(source);
    if (last?.who !== YOU || last.words !== words) throw new Refused('Somebody has written on this task since, so it stays as it is.', 409);
    return withoutLastEntry(source);
  });

  function add(title, words) {
    // Sent twice, too
    const same = places().filter(({ isArchived }) => !isArchived).find(({ path }) => {
      try {
        const there = readForm(readFileSync(path, 'utf8'));
        return there.title === title && there.state === 'progress' && (there.feedback[0]?.words ?? '') === words && there.feedback.length < 2;
      } catch {
        return false;
      }
    });
    if (same) return same.name;
    return make(title, words ? withEntry(newFile(title), YOU, words) : newFile(title));
  }

  /** A new file, called as its title is. */
  function make(title, source) {
    const plain = title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48).replace(/-$/, '');
    const name = freeName(plain || 'your-task');
    write(join(folder, `${name}.md`), source);
    return name;
  }

  /** The task a component is talked about in: the first of those that aren't put away, as the board has them (board/cards.js, inTurn). called: only one with this title */
  function openAbout(part, called) {
    return places().filter(({ isArchived }) => !isArchived)
      .map((place) => ({ ...place, ...readLoosely(readFileSync(place.path, 'utf8'), isKnown), name: place.name }))
      .filter((one) => one.part === part && (!called || one.title === called))
      .sort((a, b) => STATES.indexOf(a.state) - STATES.indexOf(b.state) || b.changed.localeCompare(a.changed))[0];
  }

  /** The task that is meant: the one named; or that of a part, which is made where there is none. */
  function meant({ task, part, title, isCalled }) {
    if (part === undefined) return placeOf(task);
    if (typeof part !== 'string' || !isKnown(part)) throw new Refused('The site has no such part.');
    const there = openAbout(part, isCalled && titleOf(title));
    if (there) return there;
    const called = titleOf(title);
    return placeOf(make(called, newFile(called, { part })));
  }

  /**
   * One change, as the page asks for it:
   *   { task, to }          to a state, or to the archive
   *   { task, to, says }    your words on it, and there
   *   { task, to, unsays }  those taken back, and where it was; `changed`, when that was
   *   { title, says }       a new task
   *   { part, title, to, says }  your words on a component; its task is made with them where it has none
   *   { part, title, isCalled, to, says }  the same, in the task of that title only: what is said of a page's designs isn't put to another matter
   *   { task, forgets }     a picture of an idea taken off it; the file stays
   * on: the version your words are about
   * Returns the name of the task.
   */
  function change({ task, part, to, says, unsays, on, title, isCalled, changed, forgets }) {
    const words = wordsOf(says ?? unsays, MOST_WORDS);
    const about = versionOf(on);
    const isAbout = part !== undefined;
    return alone(() => {
      if (title !== undefined && !isAbout) return add(titleOf(title), words);
      if (forgets !== undefined) return forget(placeOf(task), forgets);
      if (!words && (isAbout || says !== undefined)) throw new Refused('There are no words in it.');
      if (![...STATES, ARCHIVE].includes(to)) throw new Refused('A task can’t be moved there.');
      const place = meant({ task, part, title, isCalled });
      if (says !== undefined) say(place, words, about);
      if (unsays !== undefined) unsay(place, words);
      return put(place, to, changed);
    });
  }

  function forget(place, file) {
    rewrite(place.path, (source) => {
      const at = readLoosely(source).references.findIndex((one) => one.file === file);
      return at < 0 ? source : withListed(source, REFERENCES, null, at);
    });
    return place.name;
  }

  /** A picture of an idea, put to a task or a part (`meant`): { task, file, says } or { part, title, file, says }. Returns the name of the task. */
  const refer = ({ task, part, title, file, says }, bytes) => hang({ task, part, title }, { file, says, bytes, list: REFERENCES });

  /**
   * Writes a picture and names it in a task's list. file: what it was called where it comes from, of which no more is kept than letters
   * and figures;  insteadOf: one of the list, whose place it takes. Sent twice, it is there once.
   */
  async function hang(asked, { file, says, bytes, list, insteadOf }) {
    const line = titleOf(says ?? '', true);
    const kind = await kindOf(bytes);
    return alone(() => {
      const place = meant(asked);
      const at = (source) => (insteadOf ? readLoosely(source)[list].findIndex((one) => one.file === insteadOf) : undefined);
      const before = readFileSync(place.path, 'utf8');
      if (at(before) < 0) throw new Refused(`It has no picture “${insteadOf}”.`);
      // Said before the picture is written: a file with a mistake in it can't take it
      mustHaveHead(before);
      withListed(before, list, { file: 'a.jpg' });
      const called = keep(bytes, list, file, kind);
      rewrite(place.path, (source) => {
        if (readLoosely(source)[list].some((one) => one.file === called)) return source;
        return withListed(withLine(source, 'changed', now()), list, { file: called, says: line }, at(source));
      });
      return place.name;
    });
  }

  /** Writes a picture under a name nobody has; where the very same is there already, that is the one. */
  function keep(bytes, dir, file, kind) {
    const plain = parse(String(file ?? '').normalize('NFC').split(/[\\/]/).pop()).name.replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-').replace(/^\p{M}+/u, '').replace(/^-+|-+$/g, '').slice(0, 60) || 'picture';
    mkdirSync(join(folder, dir), { recursive: true });
    for (let n = 1; ; n += 1) {
      const called = `${plain}${n > 1 ? `-${n}` : ''}${kind}`;
      const path = join(folder, dir, called);
      if (!lstatSync(path, { throwIfNoEntry: false })) {
        write(path, bytes);
        return called;
      }
      if (isFile(path) && readFileSync(path).equals(bytes)) return called;
    }
  }

  const wrongsIn = (source) => {
    const { mistakes, oddPart } = readLoosely(source, isKnown);
    return [...mistakes, oddPart].filter(Boolean);
  };

  /** For the command: a new task. source: its whole file (form.js, newFile). Returns its name. */
  const begin = (title, source) => alone(() => {
    const [wrong] = wrongsIn(source);
    if (wrong) throw new Refused(wrong);
    return make(title, source);
  });

  /**
   * For the command: a task's file changed by `how`, (source) => source, which form.js has the ways for. It may leave no mistake there
   * that wasn't there before.
   */
  const edit = (name, how) => alone(() => rewrite(placeOf(name).path, (source) => {
    const after = how(source);
    const known = wrongsIn(source);
    const wrong = wrongsIn(after).find((one) => !known.includes(one));
    if (wrong) throw new Refused(wrong);
    return after;
  }));

  /** A picture's bytes, with what it is; null where there is none of that name. */
  function picture(file, dir) {
    const path = pathOfPicture(file, dir);
    return path && { type: PICTURES[extname(file).toLowerCase()], bytes: readFileSync(path) };
  }

  /** The components' small pictures there are: { stills: { 'play-button/strings': when it was made } } */
  function stills() {
    const root = join(folder, 'stills');
    const pieces = existsSync(root) ? readdirSync(root).filter((name) => statSync(join(root, name)).isDirectory()) : [];
    const made = pieces.flatMap((piece) => readdirSync(join(root, piece)).filter((file) => file.endsWith(STILL))
      .map((file) => [`${piece}/${file.slice(0, -STILL.length)}`, Math.round(statSync(join(root, piece, file)).mtimeMs)]));
    return { stills: Object.fromEntries(made) };
  }

  /** The bytes of one of them; null where there is none: only what is in the list is ever opened. */
  function still(piece, version) {
    if (!Object.hasOwn(stills().stills, `${piece}/${version}`)) return null;
    return { type: PICTURES[STILL], bytes: readFileSync(join(folder, 'stills', piece, version + STILL)) };
  }

  return { all, waits, change, refer, hang, begin, edit, openAbout, picture, stills, still };
}

/** What a picture is by its own bytes, '.jpg'. An svg, which can hold a script, is none. */
async function kindOf(bytes) {
  if (!bytes.length) throw new Refused('There is nothing in this picture.');
  if (bytes.length > MOST_PICTURE) throw new Refused(TOO_LARGE, 413);
  const { format, width, height } = await imageMetadata(bytes, 'picture').catch(() => ({}));
  if (!KINDS[format]) throw new Refused(NO_PICTURE, 415);
  if (width * height > MOST_DOTS) throw new Refused('This picture is too large to be shown here.', 413);
  return KINDS[format];
}

function versionOf(on) {
  if (on === undefined || on === null || on === '') return '';
  if (typeof on !== 'string' || !VERSION.test(on) || on !== on.trim()) throw new Refused('There can’t be such a version.');
  return on;
}

/** One line of words. */
function titleOf(value, canBeEmpty = false) {
  const called = wordsOf(value, MOST_TITLE).replace(/\s+/g, ' ');
  if (!called && !canBeEmpty) throw new Refused('A task needs a title.');
  return called;
}

/** Words someone sent: text, not too long, without what can't be seen. */
function wordsOf(value, most) {
  if (value === undefined) return '';
  if (typeof value !== 'string') throw new Refused('Only words can be written on a task.');
  // eslint-disable-next-line no-control-regex
  const words = value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F\u2028\u2029]/g, '').trim();
  if (words.length > most) throw new Refused(`That is a little long: ${most} letters at most.`, 413);
  return words;
}
