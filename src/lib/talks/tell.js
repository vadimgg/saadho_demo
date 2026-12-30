import { secondsToLength } from './length.js';

/* How a talk's length, day and language are told, in the words of content/site/talks.yaml. */

/** Words with what stands in {curly brackets} filled in: say('{n} of {all}', { n: 12, all: 449 }). */
export const say = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');

/** Whether words are written in Hindi's letters. */
export const inHindiLetters = (words) => /[\u0900-\u097f]/.test(words);

/** What was asked, from where the question itself begins: "A seeker asks: how do I find…" → "How do I find…". Told of
    someone ("A seeker asks why…") it is a sentence of its own, and stays whole. */
export const itself = (question) => question.replace(/^A seeker asks: (.)/, (_, first) => first.toUpperCase());

/** What a talk begins to tell of itself: what it is about, or where that isn't written, what it was asked. */
export const beginsWith = ({ summary, questions = [] }) => summary || (questions.length ? itself(questions[0]) : summary);

/** For an element's `lang`: "hi" for words in Hindi's letters; nothing for the page's own English. */
export const langOf = (words) => (inHindiLetters(words) ? 'hi' : undefined);

/** 732 → "12 min"; 5400 → "1 h 30 min". */
export function lengthInWords(seconds, { seconds: sec, minutes: min, hours: h }) {
  if (seconds < 60) return `${seconds} ${sec}`;
  const total = Math.round(seconds / 60);
  if (total < 60) return `${total} ${min}`;
  return total % 60 ? `${Math.floor(total / 60)} ${h} ${total % 60} ${min}` : `${total / 60} ${h}`;
}

// The day is a date alone, told the same wherever the reader is
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "2026-12-08" → "Dec 2026". */
export const monthOf = (published) => MONTH.format(new Date(published));

/** "2026-12-08" → "8 Dec 2026". Not by the browser's own British way: Chrome has "Sept" there and Safari "Sep", and the page is built once. */
export const dayOf = (published) => `${new Date(published).getUTCDate()} ${monthOf(published)}`;

// The names of months, short and whole
const SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const WHOLE = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A time of the list (times.js) in words: "2021" → "2021", "2021-03" → "March 2021"; short: "Mar". */
export const timeInWords = (time, { short = false } = {}) => (time.length === 4 ? time : (short ? SHORT : WHOLE).format(new Date(time)));

/** The small line under a title: "12 min · Dec 2026", and "in Hindi" where the title doesn't show it. */
export const metaOf = (talk, words) =>
  [lengthInWords(talk.seconds, words), monthOf(talk.published), talk.language === 'hi' && !inHindiLetters(talk.title) && words.inHindi].filter(Boolean).join(' · ');

/** A moment in a film: 252 → "4:12". */
export const timeOf = (seconds) => secondsToLength(Math.floor(seconds));
