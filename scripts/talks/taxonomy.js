import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/* The sheet names topics and tags as words; the files use their keys (content/site/taxonomy.yaml). */

// Names the sheet used that the site has changed
const RENAMED_TAGS = { Emotions: 'Feelings', 'Fear-Depression': 'Fear & Depression' };

const lower = (name) => name.trim().toLowerCase();

/** { topic(name) → key|undefined, tag(name) → key|undefined } */
export function readTaxonomy(path = 'content/site/taxonomy.yaml') {
  const { topics, tags } = parse(readFileSync(path, 'utf8'));
  const byName = (list) => new Map(list.map(({ key, name }) => [lower(name), key]));
  const topicKeys = byName(topics);
  const tagKeys = byName(tags);
  return {
    topic: (name) => topicKeys.get(lower(name)),
    tag: (name) => tagKeys.get(lower(RENAMED_TAGS[name.trim()] ?? name)),
  };
}
