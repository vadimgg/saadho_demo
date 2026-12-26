import { z } from 'astro/zod';
import { EMBLEMS } from '#components/icons/emblems.js';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { paintingNamed } from '#lib/images.js';
import { texts } from '#lib/readSection.js';

/** A passage: its paragraphs, and Gurudev's words as a quote. */
export const prose = {
  name: 'Prose',
  designs: {
    // Read in a shrine at night, the painting glowing between our words and his
    shrine: {},
  },
  attrs: {
    painting: z.string().optional(),
    // What stands over the quote: a brush emblem or a small painting (emblems.js and paintedIcons.js
    // in src/components/icons)
    emblem: z.enum([...Object.keys(EMBLEMS), ...Object.keys(PAINTED_ICONS)]).optional(),
    // 'highlight' sets the quote as a paragraph's highlight, for a long one
    quoteSize: z.enum(['s', 'm', 'l', 'highlight']).optional(),
    // 'small' for a title that is a long line on a laptop
    titleSize: z.enum(['small']).optional(),
    // The paragraphs run on the quote's wider measure
    wide: z.boolean().optional(),
  },
  holds: { opening: Infinity, quote: true },
  async read({ quote, opening }, { painting, emblem, quoteSize, titleSize, wide }) {
    if (!quote && !opening.length) throw new Error('needs a paragraph or a quote');
    return {
      titleSize,
      quote: quote && { ...quote, size: quoteSize },
      body: texts(opening),
      emblem,
      wide,
      backdrop: painting && (await paintingNamed(painting)),
    };
  },
};
