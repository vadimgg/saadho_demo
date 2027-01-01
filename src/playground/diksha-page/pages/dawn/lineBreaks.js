/* Where a line of the page may break: spaces become unbroken ones, and no letter is changed */
const NBSP = '\u00a0';
const JOINER = '\u2060';

/** A phrase that stays on one line. */
export const whole = (phrase) => phrase.replaceAll(' ', NBSP);

/** A Hindi sentence breaks only by its sense: after a comma, or before "और" (and). */
export const bySense = (sentence) => sentence.replace(/(?<!,) (?!और )/g, NBSP);

/** The last words (two, or as many as said) stay together, so that none of them stands alone on the last line; and a word with a hyphen isn't parted at it. */
export const tied = (text, last = 2) => {
  const words = text.replace(/(\p{L}|\d)-(?=\p{L})/gu, `$1-${JOINER}`).split(' ');
  return [...words.slice(0, -last), words.slice(-last).join(NBSP)].join(' ');
};

/** What follows a semicolon doesn't leave its first word behind on the line before. */
export const afterPause = (text) => text.replace(/; (\S+) /g, `; $1${NBSP}`);
