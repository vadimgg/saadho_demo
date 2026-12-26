/* What the search is given, and when, so that the page opens light: a talk's title, topics and tags
   come with the page; the questions and summaries on the first touch of the search (search.addText);
   what is said, piece by piece, for each search (said.js). Used while the site is built. */

import { lengthToSeconds } from './length.js';
import { readLine } from './transcript.js';

/** The talks people may see, newest first, from the collection `talks`. */
export const inOrder = (entries) => entries
  .filter(({ data }) => !data.draft)
  .sort((a, b) => +new Date(b.data.published) - +new Date(a.data.published) || a.id.localeCompare(b.id));

/** With the page: what the list shows and the search begins with. */
export const talksForPage = (entries) => inOrder(entries).map(({ id, data }) => ({
  id,
  youtube: data.youtube,
  title: data.title,
  ...(data.subtitle && { subtitle: data.subtitle }),
  published: day(data.published),
  seconds: lengthToSeconds(data.length),
  language: data.language,
  topics: data.topics,
  tags: data.tags,
}));

/** On the first touch of the search: for search.addText. */
export const textForSearch = (entries) => inOrder(entries)
  .filter(({ data }) => data.summary || data.questions?.length)
  .map(({ id, data }) => ({ id, ...(data.summary && { summary: data.summary }), ...(data.questions?.length && { questions: data.questions }) }));

/** For what is said (saidPieces.js): the transcripts of the talks people may see, newest first. */
export function transcriptsInOrder(entries, transcripts) {
  const of = new Map(transcripts.map(({ id, data }) => [id, data]));
  return inOrder(entries).filter(({ id }) => of.has(id)).map(({ id }) => ({ id, state: of.get(id).state, lines: of.get(id).lines ?? [] }));
}

/**
 * For a talk's own page: what is said in it, to be read. Its own language first, then the other where there is a
 * translation (two); [] where nothing can be read. transcripts: Map(name of the file → what it holds).
 * Returns [{ language, isRaw, lines: [[second, words], …] }].
 */
export const transcriptsToRead = ({ id, language }, transcripts, two) => [id, two && `${id}.${language === 'hi' ? 'en' : 'hi'}`]
  .map((name) => transcripts.get(name))
  .filter((one) => one && one.state !== 'off')
  .map((one) => ({ language: one.language, isRaw: one.state === 'raw', lines: one.lines.map(readLine) }));

/** A date as YAML gives it, a Date or its text → "2026-12-08". */
const day = (date) => (date instanceof Date ? date.toISOString() : String(date)).slice(0, 10);
