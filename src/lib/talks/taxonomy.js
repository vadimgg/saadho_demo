import { z } from 'astro/zod';
import { strictObject } from './strictObject.js';

/* content/site/taxonomy.yaml: the topics and tags that talks (and articles) are filed under. */

const key = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'is small letters, numbers and dashes, like "fear-depression"');
const name = z.string().trim().min(1, 'is empty');

export const taxonomy = strictObject('The taxonomy', {
  topics: z.array(strictObject('A topic', { key, name, tags: z.array(key).min(1, 'has no tags') })).min(1, 'has no topics'),
  tags: z.array(strictObject('A tag', { key, name, also: z.array(z.string().min(1, 'has an empty word')).optional() })).min(1, 'has no tags'),
});
