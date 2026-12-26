import { paintingNamed, picturesIn } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn, noteIn } from '../call.js';

/** Steps told as verses, the last of them the night: each ### a step, "### MahaShivRatri | the Night of Grace". */
export const steps = {
  name: 'Steps',
  designs: {
    // Each step's <Painting /> glowing over its words
    vibhuti: {},
  },
  attrs: {},
  holds: { opening: Infinity, items: 1, itemParts: { Painting: 1 }, parts: { Cta: 1, Note: 1 } },
  async read({ opening, items, parts }, attrs, page) {
    if (!items.length) throw new Error('needs a step: a line that starts with ###');
    return {
      intro: toLines(opening),
      steps: await Promise.all(
        items.map(async (s) => ({
          title: s.text,
          label: s.label,
          text: s.paragraphs[0]?.text ?? '',
          backdrop: (await picturesIn(s.parts, 'Painting', paintingNamed))[0],
        })),
      ),
      cta: await callIn(parts, page),
      note: noteIn(parts),
    };
  },
};
