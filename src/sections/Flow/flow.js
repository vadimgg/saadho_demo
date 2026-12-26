import { z } from 'astro/zod';
import { BAR_ICONS } from '#components/icons/barIcons.js';
import { paintingNamed, photoNamed, picturesIn } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';

/** A night (or a day) told moment by moment: each ### a moment, with its words and photos. */
export const flow = {
  name: 'Flow',
  designs: {
    // Photographs beside each moment's words, the painting at the foot a sunrise to scroll through
    'scenes-photos': { sunrise: true, startLeft: true },
  },
  attrs: {
    // What marks each moment: one of the bottom bar's drawings (src/components/icons/barIcons.js)
    icon: z.enum(Object.keys(BAR_ICONS)).optional(),
    painting: z.string().optional(),
  },
  // A moment's <Painting> glows beside it in a design that draws scenes
  holds: { opening: Infinity, items: 1, itemParts: { Photo: Infinity, Painting: 1 } },
  async read({ opening, items }, { icon, painting }) {
    if (!items.length) throw new Error('needs a moment: a line that starts with ###');
    return {
      intro: toLines(opening),
      icon,
      moments: await Promise.all(
        items.map(async (m) => ({
          name: m.text,
          time: m.label,
          text: m.paragraphs[0]?.text,
          photos: await picturesIn(m.parts, 'Photo', photoNamed),
          backdrop: (await picturesIn(m.parts, 'Painting', paintingNamed))[0],
        })),
      ),
      backdrop: painting && (await paintingNamed(painting)),
    };
  },
};
