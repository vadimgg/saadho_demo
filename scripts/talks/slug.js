import { transliterate } from './transliterate.js';

/* A talk's address: its title in few, readable words, ending where the title has a natural end. */

const MAX_WORDS = 6;
const MAX_LENGTH = 60;
// Little words join the others and are not counted, so "how to step out of the drama" is four words
const LITTLE = new Set(
  `the a an of to in on for and or is are was be do does did can you your our my with at by from that this it its as so
   ka ki ke ko se mein me ne par hai hain ho to bhi aur ek yeh woh`.split(/\s+/),
);
// Words that begin a second thought: a slug that has to be cut is cut before one
const CONNECTORS = new Set('while when because but if which who after before despite although than since until unless aur lekin jab jo'.split(' '));
// A title's natural ends: its sentences and the halves around a colon or a dash
const BREAK = /[?!.:;—–।|]|\s-\s|,/;
// "Part 2", "भाग २": a number that tells talks of one title apart, and so is never cut off
const PART = /\b(part|bhag)[\s-]*(\d+)\b/;

const wordsOf = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(PART, ' ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const counted = (words) => words.filter((w) => !LITTLE.has(w)).length;

/** "How to Step Out of the Drama While It's Still Playing" → "how-to-step-out-of-the-drama". The
    subtitle is read only for a part number ("Dimensions of Food", "Part 3"). */
export function slugOf(title, subtitle = '') {
  const latin = transliterate(title);
  const part = PART.exec(transliterate(`${title} ${subtitle}`).toLowerCase());
  const ending = part ? [`part-${part[2]}`] : [];
  const room = MAX_WORDS - ending.length;
  const fits = (words) => counted(words) <= room && words.join('-').length <= MAX_LENGTH - ending.join('-').length - 1;

  // Whole sentences and halves of the title, as many as fit
  let kept = [];
  for (const clause of latin.split(BREAK).map(wordsOf).filter((w) => w.length)) {
    if (!fits([...kept, ...clause])) break;
    kept = [...kept, ...clause];
  }
  // The first one alone is too long: as many words as fit, not ending on a little one
  if (!kept.length) {
    const first = wordsOf(latin.split(BREAK).find((c) => wordsOf(c).length) ?? '');
    for (const word of first) {
      if (kept.length > 2 && CONNECTORS.has(word)) break;
      if (fits([...kept, word])) kept.push(word);
    }
    while (kept.length > 1 && LITTLE.has(kept.at(-1))) kept.pop();
  }
  return [...kept, ...ending].join('-').replace(/-+$/, '') || 'talk';
}

/** `slug`, or `slug-2`, `slug-3` where `taken` has it already. */
export function freeSlug(slug, taken) {
  let candidate = slug;
  for (let n = 2; taken.has(candidate); n++) candidate = `${slug}-${n}`;
  return candidate;
}
