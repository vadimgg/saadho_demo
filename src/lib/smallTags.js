import { z } from 'astro/zod';
import { EMBLEMS } from '#components/icons/emblems.js';

/*
  The small tags a page's words may hold, for what words can't say: <Photo name="…" />. In the page's
  MDX they are written so; on the way to a section they are elements of their own (x-photo), which
  readSection.js reads. Each says what it may be given, and what may stand inside it (`holds`, as a
  section's own: readSection.js). Which of them a section takes is the section's to say.
*/

const words = z.string().trim().min(1, 'is empty');
/** One day, or a few: "2027-02-21, 2027-02-28". */
const days = words
  .transform((on) => on.split(',').map((d) => d.trim()))
  .refine((on) => on.every((d) => z.iso.date().safeParse(d).success), 'is a day, like "2027-02-13", or a few with commas between them');
/** An amount alone, "₹13,000" ("₹13,000/-" too): whom it is for has a place of its own. */
const amount = words.refine((value) => !/\/\s*\p{L}/u.test(value), 'is the amount alone, like "₹13,000"; whom it is for goes in unit="per sadhak"');
const time = z.iso.time({ precision: -1, error: 'is an hour and minutes, like "06:30"' });

export const SMALL_TAGS = {
  Batch: {
    attrs: { id: words, label: words, lang: words.optional(), timeLabel: words.optional(), timeHref: words.optional() },
    holds: { items: 1, itemParts: { Session: 1 } },
  },
  Cta: { attrs: { label: words.optional(), href: words.optional(), form: words.optional() } },
  Figure: { attrs: { value: amount, unit: words.optional(), label: words.optional() } },
  // emblem: the brush emblem that stands for it where a design draws those
  Icon: { attrs: { name: words, emblem: z.enum(Object.keys(EMBLEMS)).optional() } },
  Note: { attrs: { label: words.optional() }, holds: { opening: 1 } },
  Outro: { attrs: {}, holds: { opening: Infinity } },
  Painting: { attrs: { name: words } },
  Photo: { attrs: { name: words, label: words.optional(), caption: words.optional() }, holds: { opening: 1 } },
  Session: { attrs: { on: days, from: time, to: time.optional() } },
  // form: the element's shape (a yantra's), for a design that draws it
  Syllable: {
    attrs: { sound: words, element: words.optional(), elementScript: words.optional(), script: words.optional(), form: words.optional() },
    holds: { opening: 1 },
  },
  Voice: { attrs: { name: words, lang: words.optional() }, holds: { opening: Infinity } },
};

/** What each is on its way to a section: the element its tag becomes (src/sections/tags.js). */
export const PART_TAGS = Object.fromEntries(Object.keys(SMALL_TAGS).map((name) => [name, `x-${name.toLowerCase()}`]));
