import { z } from 'astro/zod';
import { EMBLEMS } from '#components/icons/emblems.js';

/* What a file in content/forms may say (content.config.js). Anything missing, misspelt or empty
   stops the build and is named. */

const words = z.string({ error: ({ input }) => (input === undefined ? 'is missing' : 'is not words. Put them in quotes') }).trim().min(1, 'is empty');
const group = (shape) => z.strictObject(shape, { error: ({ code, keys }) => (code === 'unrecognized_keys' ? `doesn't know ${keys.map((k) => `"${k}"`).join(', ')}. It may hold ${Object.keys(shape).join(', ')}` : 'is missing, or its lines are not set in under it') });
const emblem = z.enum(Object.keys(EMBLEMS), { error: `is one of ${Object.keys(EMBLEMS).join(', ')}` });

const field = { label: words, missing: words };
const checked = { ...field, invalid: words };

/** The words all the forms share. */
const shared = group({
  kind: z.literal('shared'),
  close: words,
  sending: words,
  failure: words,
  fields: group({ name: group(field), email: group(checked), phone: group(checked), city: group(field), country: group(field), dial: words }),
});

/** JoinPanel's: the details, answered with a link. */
const join = group({
  kind: z.literal('join'),
  title: words,
  intro: words,
  done: group({ emblem, title: words, text: words, note: words.optional(), action: words, copy: words, copied: words }),
});

/** AskPanel's: a question, then the details. */
const ask = group({
  kind: z.literal('ask'),
  question: words,
  missing: words,
  continue: words,
  edit: words,
  send: words,
  done: group({ emblem, title: words, text: words }),
});

export const formWords = z.discriminatedUnion('kind', [join, ask, shared], { error: 'is the form\'s kind: join, ask or shared' });
