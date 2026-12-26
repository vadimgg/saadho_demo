import { z } from 'astro/zod';

/** A poem: each line of it a line in the file. */
export const verse = {
  name: 'Verse',
  designs: {
    // Chanted line by line on the sand, the gold-leaf moon over waves painted on over the title
    'chant-waves-gold': { mark: 'moon-over-waves-gold', markAbove: true, size: 'highlight' },
  },
  attrs: {
    // Whose words they are
    by: z.string().optional(),
  },
  read({ opening }, { by }) {
    const lines = opening.flatMap((p) => p.lines.map((l) => l.text));
    if (!lines.length) throw new Error('needs its lines');
    return { lines, name: by };
  },
};
