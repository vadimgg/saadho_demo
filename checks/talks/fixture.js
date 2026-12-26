import { readFileSync } from 'node:fs';

/* The talks the tests search: the real ones as they stood in December 2026, so that a new talk or a
   better summary doesn't change what the tests expect. The site's own are in content/talks. */
const read = (name) => JSON.parse(readFileSync(new URL(`./fixture/${name}`, import.meta.url), 'utf8'));

export const talks = read('talks.json');
export const { topics, tags } = read('taxonomy.json');
export const titleOf = Object.fromEntries(talks.map((talk) => [talk.id, talk.title]));
