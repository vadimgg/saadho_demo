import { z } from 'astro/zod';
import { BAR_ICONS } from '#components/icons/barIcons.js';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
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
    // What marks each moment: one of the bottom bar's drawings or a small painting (barIcons.js and
    // paintedIcons.js in src/components/icons)
    icon: z.enum([...Object.keys(BAR_ICONS), ...Object.keys(PAINTED_ICONS)]).optional(),
    // A small painting for the last moment; left out, the flame of the page's marks
    lastIcon: z.enum(Object.keys(PAINTED_ICONS)).optional(),
    painting: z.string().optional(),
  },
  // A moment's <Painting> glows beside it in a design that draws scenes
  holds: { opening: Infinity, items: 1, itemParts: { Photo: Infinity, Painting: 1 } },
  async read({ opening, items }, { icon, lastIcon, painting }) {
    if (!items.length) throw new Error('needs a moment: a line that starts with ###');
    if (lastIcon && !icon) throw new Error('has lastIcon="…", which goes with icon="…", the drawing of the other moments');
    return {
      intro: toLines(opening),
      icon,
      lastIcon,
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
