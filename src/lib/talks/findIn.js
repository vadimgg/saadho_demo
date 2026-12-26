/* Finding a word in what is said in one talk, for its page: the page's search, in one text. */

import { known } from './match.js';
import { takenFor } from './near.js';
import { askedIn, wordsOf } from './words.js';

/**
 * lines: [[second, words], …]. Returns find(query) → [{ line, marks: [[from, to], …] }], the lines where it is said
 * in their order, with where in each. Of several words, every one must be said, in the line or the one beside it.
 */
export function findIn(lines) {
  const said = lines.map(([, text]) => wordsOf(text));
  const times = new Map();
  for (const { word } of said.flat()) times.set(word, (times.get(word) ?? 0) + 1);
  const vocabulary = [...times].map(([word, count]) => ({ ...known(word), count }));

  return function find(query) {
    const asked = askedIn(query).map((word) => new Set([...takenFor(word, vocabulary).fits.keys()].map((i) => vocabulary[i].word)));
    if (!asked.length) return [];
    // Which of the words asked for are in each line
    const has = said.map((words) => asked.map((taken) => words.some(({ word }) => taken.has(word))));
    const together = (a, b = []) => a.every((is, i) => is || b[i]);
    return said.flatMap((words, line) => {
      if (![has[line - 1], has[line], has[line + 1]].some((beside) => beside && together(has[line], beside))) return [];
      const marks = words.filter(({ word }) => asked.some((taken) => taken.has(word))).map(({ from, to }) => [from, to]);
      return marks.length ? [{ line, marks }] : [];
    });
  };
}
