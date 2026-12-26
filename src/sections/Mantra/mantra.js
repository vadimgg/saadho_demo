import { z } from 'astro/zod';
import { texts, toLines } from '#lib/readSection.js';

/** A mantra, syllable by syllable: each a <Syllable>, its meaning inside it. */
export const mantra = {
  name: 'Mantra',
  designs: {
    // The syllables round a mandala, chosen one at a time
    mandala: {},
  },
  attrs: {
    // The sound that holds the others, and how it is written
    om: z.string().optional(),
    omScript: z.string().optional(),
  },
  holds: { opening: Infinity, body: true, parts: { Syllable: Infinity } },
  // Words before the syllables open the section; those after them are its body
  read({ opening, body, parts }, { om, omScript }) {
    const syllables = parts.filter((p) => p.is === 'Syllable');
    if (!syllables.length) throw new Error('needs a <Syllable>');
    return {
      intro: toLines(opening),
      syllables: syllables.map(({ attrs, opening: [meaning] }) => ({ ...attrs, meaning: meaning?.text })),
      om: om && { sound: om, script: omScript },
      body: texts(body),
      bodyAccent: body.flatMap((p) => p.em)[0],
    };
  },
};
