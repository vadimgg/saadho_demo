import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/* The sheet names topics and tags as words; the files use their keys (content/site/taxonomy.yaml).
   `readSubjects` gives the file whole, for what has to look through every subject (subjects.js). */

const lower = (name) => name.trim().toLowerCase();

/** { topic(name) → key|undefined, tag(name) → key|undefined } */
export function readTaxonomy(path = 'content/site/taxonomy.yaml') {
  const { topics, tags } = parse(readFileSync(path, 'utf8'));
  const byName = (list) => new Map(list.map(({ key, name }) => [lower(name), key]));
  const topicKeys = byName(topics);
  const tagKeys = byName(tags);
  return {
    topic: (name) => topicKeys.get(lower(name)),
    tag: (name) => tagKeys.get(lower(name)),
  };
}

/** { topics: [{ key, name, tags }], tags: [{ key, name, also }] }, as the file has them. */
export function readSubjects(path = 'content/site/taxonomy.yaml') {
  const { topics, tags } = parse(readFileSync(path, 'utf8'));
  return { topics, tags: tags.map((tag) => ({ ...tag, also: tag.also ?? [] })) };
}
