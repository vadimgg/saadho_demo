/* When a word finds nothing: the words it may have been meant to be. */

import { FIT, fitting, known } from './match.js';
import { difference } from './sound.js';

/** How many letters to change, add, leave out or swap to make one word the other; over `most`, just more. */
export function lettersApart(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before = [], row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    if (Math.min(...next) > most) return most + 1;
    [before, row] = [row, next];
  }
  return row[b.length];
}

function bitsIn(bits) {
  let n = 0;
  for (; bits; bits &= bits - 1) n++;
  return n;
}

/** Consonants as they are often confused: "duk" for दुख, "bairagya" for वैराग्य. */
const loose = (bones) => bones.toLowerCase().replaceAll('v', 'b');

/** Those of a vocabulary nearest to a word that none of them fits: Map(place in the list → FIT.slip). */
export function slips(asked, vocabulary, most = asked.length < 8 ? 1 : 2) {
  const found = new Map();
  if (asked.length < 4) return found;
  let nearest = most;
  const { hindi, letters, sounds: [sound] } = known(asked), bones = loose(sound.bones);
  vocabulary.forEach(({ word, hindi: itsHindi, letters: its, sounds: [other] }, i) => {
    let apart = most + 1;
    if (itsHindi === hindi) {
      // The first letter is seldom the wrong one. A letter changed is at most two that only one of them has
      if (word.length > 3 && (word[0] === asked[0] || asked.length > 5) && bitsIn(letters ^ its) <= 2 * nearest) apart = lettersApart(asked, word, nearest);
    } else if (bones.length > 1 && other.bones.length === bones.length && loose(other.bones) === bones && difference(sound, other) < 0.6) apart = 1;
    if (apart > nearest) return;
    if (apart < nearest) { found.clear(); nearest = apart; }
    found.set(i, FIT.slip);
  });
  return found;
}

/** The words of a vocabulary that are taken for the one asked for: { fits: Map(place in the list → fit), isGuess }.
    `isGuess`: none fits it, and these are a letter or two away. */
export function takenFor(word, vocabulary) {
  const fits = fitting(word, vocabulary);
  return fits.size ? { fits, isGuess: false } : { fits: slips(word, vocabulary), isGuess: true };
}
