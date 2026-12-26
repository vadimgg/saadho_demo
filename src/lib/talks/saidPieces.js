/* What is said in the talks, cut into pieces that a phone can fetch (said.js reads them). Made while
   the site is built, by src/pages/talks/said/[piece].json.js.

   Three kinds of piece, by name:
     index          the talks, and which word piece holds which sounds
     <version>-w<n> words, by their sound, each with the talks and lines it is said in
     <version>-t<talk>-<n>  the lines themselves, a few minutes of one talk

   Words are kept by sound, so that ध्यान and "dhyan" are in the same piece. The version changes with
   the words, so that a piece kept by the browser never meets a newer index. */

import { soundsOf } from './sound.js';
import { isHindi, isSmall, wordsOf } from './words.js';

/** Letters in a piece of words, before the server presses it to about half. */
const WORDS_IN_PIECE = 16_000;
/** Lines of 15 seconds in a piece of text. */
export const LINES_IN_PIECE = 40;

const LINE = /^(?:(\d+):)?(\d+):(\d\d)\s+(.*)$/s;
/** "1:02:12 what is said" → [3732, "what is said"]. */
export function readLine(line) {
  const [, hours = 0, minutes, seconds, text] = line.match(LINE) ?? [];
  if (text === undefined) throw new Error(`A line of a transcript begins with its time, like "0:12 What is said": ${line.slice(0, 60)}`);
  return [hours * 3600 + minutes * 60 + +seconds, text];
}

/** transcripts: [{ id, state, lines }], the newest talk first. → Map(name → what the piece holds). */
export function saidPieces(transcripts) {
  const told = transcripts.filter(({ state, lines }) => state !== 'off' && lines.length).map(({ id, lines }) => ({ id, lines: lines.map(readLine) }));
  const words = wordPieces(told);
  const version = shortHash(JSON.stringify([told, words]));
  const pieces = new Map([['index', { version, talks: told.map(({ id, lines }) => [id, lines.length]), from: words.map(({ from }) => from) }]]);
  words.forEach(({ said }, n) => pieces.set(`${version}-w${n}`, said));
  told.forEach(({ lines }, talk) => {
    for (let at = 0; at < lines.length; at += LINES_IN_PIECE) pieces.set(`${version}-t${talk}-${at / LINES_IN_PIECE}`, lines.slice(at, at + LINES_IN_PIECE));
  });
  return pieces;
}

/** [{ from, said: { word: places } }]: the words in the order of their consonants, cut where a piece is full. */
function wordPieces(told) {
  const bySound = new Map();
  for (const [word, places] of placesOf(told)) {
    // A word that can be heard in two ways is kept under both
    for (const bones of new Set(soundsOf(word).map((sound) => sound.bones))) {
      if (!bySound.has(bones)) bySound.set(bones, {});
      bySound.get(bones)[word] = places;
    }
  }
  const pieces = [];
  let size = Infinity;
  for (const bones of [...bySound.keys()].sort()) {
    const said = bySound.get(bones);
    if (size > WORDS_IN_PIECE) { pieces.push({ from: bones, said: {} }); size = 0; }
    Object.assign(pieces.at(-1).said, said);
    size += JSON.stringify(said).length;
  }
  return pieces;
}

/**
 * Where each word is said, written small: a group for each talk, its numbers in base 36 with dots
 * between. First the talk, counted from the one before; then the line where the word is said best;
 * then its other lines, counted from the one before.
 */
function placesOf(told) {
  const places = new Map();
  told.forEach(({ lines }, talk) => {
    const inTalk = new Map();
    lines.forEach(([, text], line) => {
      const times = new Map();
      for (const { word } of wordsOf(text)) if (!isSmall(word) && (word.length > 1 || isHindi(word))) times.set(word, (times.get(word) ?? 0) + 1);
      for (const [word, n] of times) {
        if (!inTalk.has(word)) inTalk.set(word, []);
        inTalk.get(word).push({ line, n, length: text.length });
      }
    });
    for (const [word, said] of inTalk) {
      // Where it is said most often, and with the most round it
      const best = said.reduce((a, b) => (b.n > a.n || (b.n === a.n && b.length > a.length) ? b : a));
      let before = 0;
      const others = said.filter((one) => one !== best).map(({ line }) => { const step = line - before; before = line; return step; });
      if (!places.has(word)) places.set(word, { last: 0, groups: [] });
      const written = places.get(word);
      written.groups.push([talk - written.last, best.line, ...others].map((n) => n.toString(36)).join('.'));
      written.last = talk;
    }
  });
  return new Map([...places].map(([word, { groups }]) => [word, groups.join(' ')]));
}

/** What saidPieces wrote for one word → [{ talk, lines: [best, …the others in order] }]. */
export function readPlaces(written) {
  let talk = 0;
  return written.split(' ').map((group) => {
    const [step, best, ...steps] = group.split('.').map((n) => parseInt(n, 36));
    let line = 0;
    talk += step;
    return { talk, lines: [best, ...steps.map((more) => (line += more))] };
  });
}

function shortHash(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}
