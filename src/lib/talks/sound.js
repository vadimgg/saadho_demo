/* How a word sounds, the same for ध्यान and "dhyan": the bridge between Hindi and English letters.

   A sound is its consonants, a letter each (`bones`: "Dyn"), and the vowels between them
   (`vowels`: one more than the consonants, the first standing before them). Consonants must agree;
   vowels, which people write as they please, cost a little where they differ (`difference`).

   `doubled` has a 1 for each consonant written double: a "bacche" is बच्चे before it is बचें.

   A word in English letters is read twice: as Hindi ("gita" → गीता) and as English, for the many
   English words that are written in Hindi letters ("energy" → एनर्जी). */

import { IN_HINDI } from './english.js';
import { isHindi, plain } from './words.js';

const LETTER = {
  क: 'k', ख: 'K', ग: 'g', घ: 'G', ङ: 'n', च: 'c', छ: 'c', ज: 'j', झ: 'j', ञ: 'n', ट: 't', ठ: 'T', ड: 'd', ढ: 'D', ण: 'n',
  त: 't', थ: 'T', द: 'd', ध: 'D', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'B', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'S', ष: 'S', स: 's', ह: 'h', ळ: 'l',
};
/* Capitals are the long vowels and the double ones: E for ऐ, O for औ, Q for ऑ, Y for the end of समय. '~' is the short a that a
   consonant carries unwritten, and that is often not said. */
const VOWEL = {
  अ: 'a', आ: 'A', इ: 'i', ई: 'I', उ: 'u', ऊ: 'U', ए: 'e', ऐ: 'E', ओ: 'o', औ: 'O', ऑ: 'Q', ऍ: 'e',
  'ा': 'A', 'ि': 'i', 'ी': 'I', 'ु': 'u', 'ू': 'U', 'े': 'e', 'ै': 'E', 'ो': 'o', 'ौ': 'O', 'ॉ': 'Q', 'ॅ': 'e',
};
const BEFORE_M = 'pfbBm';

/** Consonants and vowels, gathered one after another. */
function builder() {
  const bones = [], doubled = [], vowels = [''];
  return {
    bones, vowels,
    bone(letter, vowel = '') {
      // A doubled consonant is one: गुस्सा, "gusa"; बुद्ध, "budh"
      const last = bones.at(-1);
      const double = last && !vowels.at(-1) && last.toLowerCase() === letter.toLowerCase();
      if (double) { bones.pop(); vowels.pop(); doubled.pop(); }
      bones.push(letter);
      doubled.push(double ? 1 : 0);
      vowels.push(vowel);
    },
    vowel(letter) { vowels.push((vowels.pop() + letter).replace('~', '')); },
    done: (more) => ({ bones: bones.join(''), vowels, doubled, ...more }),
  };
}

function hindiSounds(word) {
  const made = builder(), letters = [...word.replace(/ज्ञ/g, 'ग्य')];
  let nasal = false;
  letters.forEach((letter, i) => {
    const next = letters[i + 1];
    if (letter === 'ृ' || letter === 'ऋ') { if (letter === 'ृ') made.vowels[made.vowels.length - 1] = ''; made.bone('r', 'i'); }
    // समय is said, and written, "samay": the last य is part of the vowel
    else if (letter === 'य' && !next && made.bones.length && made.vowels.at(-1)) made.vowel('Y');
    else if (LETTER[letter]) made.bone(LETTER[letter], next === '्' ? '' : '~');
    else if (VOWEL[letter]) made.vowel(VOWEL[letter]);
    else if (letter === 'ं') { if (next) made.bone(BEFORE_M.includes(LETTER[next]) ? 'm' : 'n'); else nasal = true; }
    else if (/[0-9]/.test(letter)) made.bone(letter);
  });
  if (made.vowels.at(-1) === '~') made.vowels[made.vowels.length - 1] = '';
  const sound = made.done({ extra: 0, latin: false });
  if (!nasal) return [sound];
  // The n at the end of मैं is written ("main") or left out ("mai"); after a long a mostly left out ("maa")
  return [sound, { ...sound, bones: `${sound.bones}n`, vowels: [...sound.vowels, ''], extra: sound.vowels.at(-1) === 'A' ? 0.25 : 0.05 }];
}

const TWO = { ch: 'c', kh: 'K', gh: 'G', jh: 'j', th: 'T', dh: 'D', ph: 'f', bh: 'B', sh: 'S' };
const ONE = { q: 'k', c: 'k', w: 'v', z: 'j' };
const LATIN_VOWELS = [[/aa+/g, 'A'], [/ee+|ii+/g, 'I'], [/oo+|uu+/g, 'U'], [/ay$/, 'Y'], [/ai|ay|ei|ey/g, 'E'], [/au|ou/g, 'O'], [/Ai/g, 'AI'], [/Ay/g, 'AY'], [/oy/g, 'oi'], [/y/g, 'i']];

/** English letters, read the way Hindi is written in them. */
function latinSound(word, more) {
  const made = builder();
  const parts = word.replace(/c+h(c*h)*/g, (all) => (all.length > 3 || all === 'cch' ? 'chch' : 'ch')).replace(/x/g, 'ks').replace(/^gn|jn/g, 'gy')
    // A y before a vowel is a consonant ("dhyan"), elsewhere a vowel or part of one ("hriday", "energy")
    .replace(/y(?=[aeiou])/g, 'Y')
    .match(/[aeiouy]+|[ckgjtdpbs]h|[a-z]|Y|[0-9]/g) ?? [];
  for (const part of parts) {
    if (/^[aeiouy]/.test(part)) made.vowel(LATIN_VOWELS.reduce((v, [from, to]) => v.replace(from, to), part));
    else made.bone(TWO[part] ?? ONE[part] ?? part.toLowerCase());
  }
  return made.done({ extra: 0, latin: true, ...more });
}

/** What English spelling hides, written out as it is said. */
const ENGLISH = [
  [/^kn/, 'n'], [/^wr/, 'r'], [/ght/g, 't'], [/igh/g, 'i'],
  [/(?:ss|sc|t|s|c)i(?=on|ou|al|en|an)/g, 'sh'], [/ture/g, 'cher'], [/ssure/g, 'sher'],
  [/dge/g, 'j'], [/g(?=e(?!e)|i|y(?![aeiou]))/g, 'j'], [/cc(?=[eiy])/g, 'ks'], [/s?c(?=[eiy])/g, 's'], [/ck/g, 'k'], [/qu/g, 'kv'],
  [/w(?![aeiou])/g, 'u'], [/(?<=[^aeiou])e$/, ''],
];

/** Spellings that Hindi in English letters never has. */
const ONLY_ENGLISH = /c(?!c?h)|ght|[ts]ion|ture$|ness$/;

/** The ways a word (plain) can sound. The first is how it is read as Hindi. */
export function soundsOf(word) {
  if (isHindi(word)) return hindiSounds(word);
  if (Object.hasOwn(IN_HINDI, word)) return hindiSounds(plain(IN_HINDI[word]));
  const english = latinSound(ENGLISH.reduce((w, [from, to]) => w.replace(from, to), word), { english: true });
  return ONLY_ENGLISH.test(word) ? [english] : [latinSound(word), english];
}

/* What it costs to take one vowel for the other. Anything not here is another word: 1. */
const costs = (table) => new Map(Object.entries(table).flatMap(([cost, pairs]) =>
  pairs.split(',').flatMap((pair) => { const [a, b] = pair.trim().replaceAll('-', '').split('/'); return [[`${a}|${b}`, +cost], [`${b}|${a}`, +cost]]; })));
// '-' is no vowel at all
const NEAR = costs({
  0: '~/-, ~/a, QY/oi, oY/oi, AY/AI',
  0.1: 'i/I, u/U, Y/E',
  0.15: 'a/A, E/AI, Y/AY',
  0.25: 'e/E, o/O, Q/o, Q/a, Q/A, Q/O',
  0.3: 'a/-',
  0.5: '~/A, ~/e, e/i, e/I, o/u, o/U, E/a, O/a',
  0.75: '~/i, ~/u, ~/o',
});
/** At a word's end they matter less: "shiva" is शिव, "seva" सेवा. */
const LAST = costs({ 0: 'a/A, i/I, u/U', 0.15: 'a/-' });
/** What English letters stand for in English. */
const AS_ENGLISH = costs({
  0: 'ea/I, ea/e, ea/A, ie/AI, oa/o, i/Ai, ui/i, U/u, O/Au, O/AU',
  0.2: 'a/e, a/E, u/~, e/I, O/Q, e/~, o/~, i/~, ia/iA, io/~, o/A',
});

const between = (a, b, last, english) => {
  if (a === b) return 0;
  const pair = `${a}|${b}`;
  return (last ? LAST.get(pair) : undefined) ?? (english ? AS_ENGLISH.get(pair) : undefined) ?? NEAR.get(pair) ?? 1;
};

/** How far apart the vowels of two sounds with the same consonants are; `upTo` of them, for a beginning. */
export function difference(a, b, upTo = a.vowels.length) {
  // A word that begins with a vowel is another than one that doesn't
  if (!a.vowels[0] !== !b.vowels[0]) return Infinity;
  let sum = a.extra + b.extra;
  const whole = upTo === a.vowels.length;
  if (a.latin !== b.latin) {
    const [latin, hindi] = a.latin ? [a, b] : [b, a];
    // Left out as often as not where it belongs ("bache"), seldom written where it doesn't
    // (words.js writes द्द and त्त single, as they are written either way)
    for (let i = 0; i < upTo - 1; i++) if (latin.doubled[i] !== hindi.doubled[i] && !'td'.includes(latin.bones[i])) sum += latin.english ? 0 : latin.doubled[i] ? 0.3 : 0.05;
  }
  // In Hindi letters ऑ and ओ are kept apart: गॉड is not गोद
  if (!a.latin && !b.latin) for (let i = 0; i < upTo; i++) if (`${a.vowels[i]}${b.vowels[i]}`.match(/^(Qo|oQ)$/)) sum += 0.25;
  for (let i = 0; i < upTo; i++) sum += between(a.vowels[i], b.vowels[i], whole && i === upTo - 1, a.english || b.english);
  return sum;
}
