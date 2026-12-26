/* How well a word that is asked for fits a word of a talk: from FIT.whole down to 0, not at all.
   Both searches use this: search.js in titles and summaries, said.js in what is said. */

import { IN_HINDI } from './english.js';
import { isHindi, stem } from './words.js';
import { difference, soundsOf } from './sound.js';

export const FIT = {
  whole: 1,        // as it is written
  sound: 0.95,     // as it sounds, in the other letters: "gussa" and गुस्सा. A little less for each vowel that differs
  family: 0.88,    // the same word with another ending: attachments, attachment
  beginning: 0.85, // as someone types
  ending: 0.75,    // as it sounds, with another ending: "vichar" and विचारों
  bridge: 0.7,     // as the beginning of what it sounds like: "sadh" and साधना
  nearly: 0.65,    // its vowels are not quite the same: "purpose" and पर्पस
  slip: 0.4,       // a letter or two wrong (near.js)
};
const SOUNDS_RIGHT = 0.9;

/** Hindi in English letters, without its ending: rishta, rishte, rishton. */
const latinStem = (word) => (Object.hasOwn(IN_HINDI, word) ? word : word.replace(/(?<=..)(aon|iyon|on|ein|en|e|a)$/, ''));

/** A word (plain) with all that is worked out of it once. A list of these is a vocabulary. */
export function known(word) {
  const hindi = isHindi(word), bare = stem(word), heard = hindi ? bare : latinStem(word);
  return { word, hindi, stem: bare, sounds: soundsOf(word), shorter: heard !== word, stemSound: soundsOf(heard)[0], letters: lettersIn(word) };
}

/** Which letters a word has, a bit for each: a quick way to see that two words are far apart (near.js). */
function lettersIn(word) {
  let bits = 0;
  for (let i = 0; i < word.length; i++) bits |= 1 << (word.charCodeAt(i) & 31);
  return bits;
}

/* How far vowels may be apart, by the number of consonants: short words must agree better. */
const surely = (bones) => (bones.length < 4 ? 0.35 : 0.5);
const nearly = (bones) => (bones.length < 3 ? 0.35 : bones.length === 3 ? 0.8 : 1.2);

/** Two sounds as whole words. */
function heardAs(a, b) {
  if (a.bones !== b.bones) return 0;
  const english = a.english || b.english;
  if (english && a.bones.length < 3) return 0;
  const apart = difference(a, b);
  return apart <= surely(a.bones) && !english ? FIT.sound - apart / 10 : apart <= nearly(a.bones) ? FIT.nearly - apart / 20 : 0;
}

/** The first sound as the beginning of the second. */
function begins(a, b) {
  const n = a.bones.length, last = a.vowels[n];
  if (n < 2 || a.english || a.extra || b.bones.length === n || !b.bones.startsWith(a.bones)) return false;
  return difference(a, b, last ? n + 1 : n) < 0.3;
}

function sameLetters(asked, one) {
  const [a] = asked.sounds, [b] = one.sounds;
  if (a.bones === b.bones) {
    const apart = difference(a, b);
    // ि for ी, or "dhyaan" for "dhyan"; but "feel" is not "fill"
    if (asked.hindi ? apart <= 0.2 : apart <= surely(a.bones) && (a.bones.length > 2 || /aa/.test(asked.word + one.word))) return FIT.sound;
  }
  // "yoga" and "yog", "shiva" and "shiv"
  if (!asked.hindi && Math.min(asked.word.length, one.word.length) > 2 && (asked.word === `${one.word}a` || one.word === `${asked.word}a`)) return FIT.sound;
  if (asked.stem === one.stem) return FIT.family;
  return asked.word.length > 1 && one.word.startsWith(asked.word) ? FIT.beginning : 0;
}

function otherLetters(asked, one) {
  let whole = 0, alike = false;
  for (const a of asked.sounds) for (const b of one.sounds) if (a.bones[0] === b.bones[0]) { alike = true; whole = Math.max(whole, heardAs(a, b)); }
  // Most words begin with another sound, and are done with here
  if (whole || !alike) return whole;
  const a = asked.stemSound, b = one.stemSound;
  if ((asked.shorter || one.shorter) && a.bones.length > 1 && heardAs(a, b) > (a.bones.length < 3 ? 0.94 : SOUNDS_RIGHT)) return FIT.ending;
  if (asked.word.length >= (asked.hindi ? 3 : 4)) for (const a of asked.sounds) for (const b of one.sounds) if (begins(a, b)) return FIT.bridge;
  return 0;
}

const fitOf = (asked, one) => (one.word === asked.word ? FIT.whole : asked.hindi === one.hindi ? sameLetters(asked, one) : otherLetters(asked, one));

/** Every word of a vocabulary that fits the one asked for, and how well: Map(place in the list → fit). */
export function fitting(word, vocabulary) {
  const asked = known(word), same = new Map(), other = new Map();
  vocabulary.forEach((one, i) => {
    const fit = fitOf(asked, one);
    if (fit) (one.hindi === asked.hindi ? same : other).set(i, fit);
  });
  const best = Math.max(0, ...other.values()), whole = Math.max(best, ...same.values()) > FIT.beginning;
  // Of the words that sound only nearly so, the nearest, and only where none sounds right
  keep(other, (fit) => fit > FIT.nearly || fit > best - 0.01);
  // A short word is the beginning of too many others, and sounds like too many: "man" is मन, not मान
  // nor मंत्र. (`count`: how often a word is there. A nearer one that hardly ever is doesn't stand in the way)
  if (asked.sounds[0].bones.length < 3) {
    const sounding = [...other];
    keep(other, (fit, i) => (!whole || fit >= FIT.ending) && !(fit > SOUNDS_RIGHT && sounding.some(([j, nearer]) => nearer > fit && vocabulary[j].count >= vocabulary[i].count)));
  }
  if (whole && word.length <= 3) keep(same, (fit) => fit > FIT.beginning);
  return new Map([...same, ...other]);
}

const keep = (found, good) => { for (const [i, fit] of found) if (!good(fit, i)) found.delete(i); };
