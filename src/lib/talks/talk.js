import { z } from 'astro/zod';
import { day } from './day.js';
import { lengthToSeconds } from './length.js';
import { strictObject } from './strictObject.js';

/* A talk: content/talks/<slug>.yaml. The slug is its address, /talks/<slug>, fixed once made. The
   topics and tags are keys of content/site/taxonomy.yaml, checked in check.js. */

const words = (what) => z.string().trim().min(1, `is empty. ${what}`);
const keys = (name, min, max) =>
  z
    .array(z.string().min(1, 'has an empty place'), {
      error: (issue) => (issue.code === 'invalid_type' ? `is a list, like [${name === 'topics' ? 'mind, emotions' : 'anger, peace'}]` : undefined),
    })
    .min(min, `has none: a talk has at least ${min} of them`)
    .max(max, { error: (issue) => `has ${issue.input.length}, and a talk has at most ${max}. Keep the ones that say most` })
    .refine((list) => new Set(list).size === list.length, 'names one twice');

export const talk = strictObject('A talk', {
  youtube: z.string().regex(/^[\w-]{11}$/, 'is the 11 letters after v= in the YouTube address, like "wcjvAjEM0LU"'),
  title: words('Every talk needs its title'),
  // What the title's tail said that a reader would miss: "ASK #59", "Part 2"
  subtitle: words('Leave it out if there is none').optional(),
  published: day,
  length: z
    .string()
    .refine((l) => lengthToSeconds(l) !== null, { error: (issue) => `is "${issue.input}", which is not a length. A length is minutes and seconds, like "12:12", or "1:02:03" for over an hour` }),
  language: z.enum(['hi', 'en'], { error: 'is hi (Hindi) or en (English): the language spoken' }),
  topics: keys('topics', 1, 2),
  tags: keys('tags', 1, 3),
  summary: words('Leave it out if there is none').optional(),
  // The questions answered in the talk, each a whole sentence
  questions: z.array(words('Leave a question out rather than empty')).min(1, 'is empty: leave it out if there are none').optional(),
  // Which of YouTube's three still frames of the film to use, when the picked one is a poor one
  still: z.union([z.literal(1), z.literal(2), z.literal(3)], { error: "is 1, 2 or 3: which of YouTube's three frames" }).optional(),
  // Reachable, but left out of lists and search engines until it is ready
  draft: z.boolean().optional(),
});
