import { readSheet } from 'read-excel-file/node';
import { dayText } from '../../src/lib/talks/day.js';
import { lengthToSeconds, secondsToLength } from '../../src/lib/talks/length.js';

/* The owner's spreadsheet, a row for each talk:
   Title · Description · YouTube link · Topics · Tags · Duration · Published date · Slug · Imported on
   Only read, never written. */

const COLUMNS = { title: 0, description: 1, link: 2, topics: 3, tags: 4, duration: 5, published: 6, slug: 7, importedOn: 8 };
const list = (cell) => String(cell ?? '').split(';').map((x) => x.trim()).filter(Boolean);

/** Every talk's row: { row (as the sheet numbers it), title, description, youtube, topics, tags,
    length, published, slug }, and the problems that a row has. */
export async function readRows(path) {
  const [, ...rows] = await readSheet(path);
  const talks = [];
  const problems = [];
  rows.forEach((cells, i) => {
    const row = i + 2;
    const at = (name) => cells[COLUMNS[name]];
    if (cells.every((c) => c == null || c === '')) return;
    const youtube = /(?:v=|youtu\.be\/)([\w-]{11})/.exec(String(at('link') ?? ''))?.[1];
    if (!youtube) return problems.push(`row ${row}: "${at('link') ?? ''}" has no YouTube film in it`);
    const seconds = lengthToSeconds(String(at('duration') ?? '').trim());
    const published = dayText(at('published') instanceof Date ? at('published') : String(at('published') ?? '').trim());
    if (seconds === null) problems.push(`row ${row}: the duration "${at('duration') ?? ''}" is not minutes and seconds`);
    if (!published) problems.push(`row ${row}: the published date "${at('published') ?? ''}" is not a day like 2026-12-08`);
    talks.push({
      row,
      youtube,
      title: String(at('title') ?? '').trim(),
      description: at('description'),
      topics: list(at('topics')),
      tags: list(at('tags')),
      length: seconds === null ? null : secondsToLength(seconds),
      published,
      slug: String(at('slug') ?? '').trim() || null,
    });
  });
  return { talks, problems };
}
