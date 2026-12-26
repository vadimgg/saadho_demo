import { z } from 'astro/zod';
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
    // The brush emblem over the quote (src/components/icons/emblems.js)
    emblem: z.string().optional(),
    // 'highlight' sets the quote as a paragraph's highlight, for a long one
    quoteSize: z.enum(['s', 'm', 'l', 'highlight']).optional(),
    // 'small' for a title that is a long line on a laptop
    titleSize: z.enum(['small']).optional(),
    // The paragraphs run on the quote's wider measure
    wide: z.boolean().optional(),
  },
  async read({ quote, opening }, { painting, emblem, quoteSize, titleSize, wide }) {
    if (!quote && !opening.length) throw new Error('needs a paragraph or a quote');
    if (quote && !quote.name) throw new Error('has a quote that needs whose words they are: a last line like "> — Gurudev"');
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
