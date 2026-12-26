import { z } from 'astro/zod';
import { paintingNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn, noteIn } from '../call.js';

/** The page's last word: its ## the line, then a few quiet lines and the call. */
export const closing = {
  name: 'Closing',
  titled: false,
  designs: {
    // The watercolour over the line, in a lamp's light
    linga: {},
  },
  attrs: {
    painting: z.string().optional(),
    // The brush marker that stands over the line where there is no painting
    mark: z.enum(['dot', 'drop', 'flame']).optional(),
  },
  holds: { opening: Infinity, quote: true, parts: { Cta: 1, Note: 1 } },
  async read({ title, quote, opening, parts }, { painting, mark }, page) {
    if (!title) throw new Error('needs its line: one that starts with ##');
    return {
      text: title,
      note: toLines(opening),
      quote,
      cta: await callIn(parts, page),
      after: noteIn(parts),
      painting: painting && (await paintingNamed(painting)),
      mark,
    };
  },
};
