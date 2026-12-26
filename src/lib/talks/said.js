/* Searching what is said in the talks: each talk once, with the line that answers best.

   The words of all the talks are far too many to send, so they lie in small pieces beside the site
   (saidPieces.js says how). A search fetches the one that holds the word, and then the lines that are
   shown, a small piece for each talk. A better search, on a server for example, would replace this file
   alone: makeSaid(…) → said(query) → { talks: [{ id, more }], isGuess, read(id) → { at, text, marks } }. */

import { FIT, fitting, known } from './match.js';
import { slips } from './near.js';
import { LINES_IN_PIECE, readPlaces } from './saidPieces.js';
import { isHindi, isSmall, wordsOf } from './words.js';

/**
 * fetchPiece(name) → a promise of what the piece holds. said(query) → a promise of { talks, isGuess, read }:
 * `talks` is every talk it is said in, the best first, with how many `more` times it is said there
 * than its best moment; read(id) → a promise of that moment, { at, text, marks }, `at` in seconds: only
 * then are its words fetched. A word of the query that nobody says finds nothing: every word must be
 * said, close together. `isGuess`: a word was taken for another, a letter or two away (near.js).
 */
export function makeSaid(fetchPiece) {
  const fetched = new Map(), vocabularies = new Map();
  const get = (name) => {
    if (!fetched.has(name)) {
      const piece = Promise.resolve(fetchPiece(name));
      // Without a connection now, there may be one at the next word
      piece.catch(() => fetched.delete(name));
      fetched.set(name, piece);
    }
    return fetched.get(name);
  };

  /** The words of a piece, ready to be compared. */
  async function vocabularyOf(name) {
    const piece = await get(name);
    if (!vocabularies.has(name)) vocabularies.set(name, Object.entries(piece).map(([word, written]) => ({ ...known(word), written, count: written.length })));
    return vocabularies.get(name);
  }

  /** Where one word is said: Map(talk → Map(line → how well it fits, and OWN if in its own letters)), and the words that were taken for it. */
  async function whereSaid(word, { version, from }) {
    const names = new Set(known(word).sounds.map(({ bones }) => `${version}-w${Math.max(0, from.findLastIndex((first) => first <= bones))}`));
    // A word with two sounds is in two pieces, and may be in both: once is enough
    const vocabulary = [...new Map((await Promise.all([...names].map(vocabularyOf))).flat().map((one) => [one.word, one])).values()];
    let fits = fitting(word, vocabulary);
    const isGuess = !fits.size;
    if (isGuess) fits = slips(word, vocabulary);
    // A word as it was typed always comes before one in the other letters, which only sounds like it
    const { hindi } = known(word);
    fits = new Map([...fits].map(([i, fit]) => [i, vocabulary[i].hindi === hindi ? fit + OWN : fit]));
    const talks = new Map(), taken = new Set();
    for (const [i, fit] of [...fits].sort((a, b) => b[1] - a[1])) {
      taken.add(vocabulary[i].word);
      for (const { talk, lines } of readPlaces(vocabulary[i].written)) {
        if (!talks.has(talk)) talks.set(talk, new Map());
        // The first line set is the best one of the word that fits best (a Map keeps the order)
        for (const line of lines) if (!talks.get(talk).has(line)) talks.get(talk).set(line, fit);
      }
    }
    return { talks, taken, isGuess };
  }

  return async function said(query) {
    const asked = [...new Set(wordsOf(query).map(({ word }) => word))].filter((word) => !isSmall(word) && (word.length > 1 || isHindi(word)));
    if (!asked.length) return NOWHERE;
    const index = await get('index');
    if (!index.talks.length) return NOWHERE;
    const words = await Promise.all(asked.map((word) => whereSaid(word, index)));

    const found = [];
    for (const [talk, lines] of words[0].talks) {
      const [id, length] = index.talks[talk];
      const moments = together([lines, ...words.slice(1).map((word) => word.talks.get(talk))]);
      if (!moments.length) continue;
      const [best] = moments;
      // How well it fits, then how much of the talk is about it
      found.push({ id, talk, best, more: moments.length - 1, score: best.fit * 10 + Math.min(2, moments.length / Math.sqrt(length)) });
    }
    // The talks are newest first, and stay so among equals
    found.sort((a, b) => b.score - a.score || a.talk - b.talk);
    const taken = new Set(words.flatMap((word) => [...word.taken]));
    const byId = new Map(found.map((one) => [one.id, one]));
    const read = async (id) => {
      const { talk, best } = byId.get(id);
      const lines = await Promise.all(best.lines.map(async (line) => (await get(`${index.version}-t${talk}-${Math.floor(line / LINES_IN_PIECE)}`))[line % LINES_IN_PIECE]));
      const text = lines.map(([, line]) => line).join(' ');
      return { at: lines[0][0], text, marks: wordsOf(text).filter(({ word }) => taken.has(word)).map(({ from, to }) => [from, to]) };
    };
    return { talks: found.map(({ id, more }) => ({ id, more })), isGuess: words.some((word) => word.isGuess), read };
  };
}

/**
 * The moments in one talk where every word is said, in one line or in two that follow each other:
 * [{ lines, fit }], the best first.
 */
function together([first, ...others]) {
  if (others.includes(undefined)) return [];
  const moments = [];
  for (const [line, fit] of first) {
    const inOne = others.map((word) => word.get(line));
    if (!inOne.includes(undefined)) moments.push({ lines: [line], fit: mean([fit, ...inOne]) });
    else for (const [a, b] of [[line - 1, line], [line, line + 1]]) {
      const inTwo = others.map((word) => Math.max(word.get(a) ?? 0, word.get(b) ?? 0));
      if (!inTwo.includes(0)) { moments.push({ lines: [a, b], fit: mean([fit, ...inTwo]) - APART }); break; }
    }
  }
  // Only for one word does the order say which is best
  return others.length ? moments.sort((a, b) => b.fit - a.fit) : moments;
}
const NOWHERE = { talks: [], isGuess: false };
/** More than any fit: what a word in its own letters has over one that only sounds like it. */
const OWN = 1;
/** Said in two lines is a little less than said in one. */
const APART = FIT.whole / 10;
const mean = (numbers) => numbers.reduce((a, b) => a + b) / numbers.length;
