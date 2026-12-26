import { transliterate } from './transliterate.js';

/* A talk's address: its title in few, readable words. */

const MAX_WORDS = 6;
const MAX_LENGTH = 60;
// Words that can go when a title is too long for an address, the least telling first
const SMALL = new Set(
  `the a an of to in on for and or is are was be do does did can your you our my with at by from that this it its as so
   ka ki ke ko se mein me ne par hai hain ho to bhi aur ek yeh woh`.split(/\s+/),
);

// "Part 2", "भाग २": a number that tells talks of one title apart, and so is never cut off
const PART = /\b(part|bhag)[\s-]*(\d+)\b/;

/** "How to Be Firm With People You Care About" → "how-to-be-firm-with-people". The subtitle is
    read only for a part number ("Dimensions of Food", "Part 3"). */
export function slugOf(title, subtitle = '') {
  const part = PART.exec(transliterate(`${title} ${subtitle}`).toLowerCase());
  const words = transliterate(title)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(PART, ' ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  // The part number counts as one word, and is the last
  const ending = part ? [`part-${part[2]}`] : [];
  const room = MAX_WORDS - ending.length;
  // Too many words: the small ones go, from the end, one at a time
  for (let i = words.length - 1; i >= 0 && words.length > room; i--) if (SMALL.has(words[i])) words.splice(i, 1);
  let kept = [...words.slice(0, room), ...ending];
  while (kept.join('-').length > MAX_LENGTH && kept.length > 1) kept.splice(-1 - ending.length, 1);
  return kept.join('-').slice(0, MAX_LENGTH).replace(/-+$/, '') || 'talk';
}

/** `slug`, or `slug-2`, `slug-3` where `taken` has it already. */
export function freeSlug(slug, taken) {
  let candidate = slug;
  for (let n = 2; taken.has(candidate); n++) candidate = `${slug}-${n}`;
  return candidate;
}
