import { z } from 'astro/zod';
import { photoNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';

/** Photographs, each a <Photo name="…" label="…" caption="…">with its words</Photo>. */
export const gallery = {
  name: 'Gallery',
  designs: {
    // A row of cards on the paper, a photo over its words, the centre one full size
    'cards-paper': { surface: 'paper' },
  },
  attrs: {
    // What the ways back and on are called
    earlier: z.string().default('Earlier'),
    later: z.string().default('Later'),
  },
  holds: { opening: Infinity, parts: { Photo: Infinity } },
  async read({ opening, parts }, { earlier, later }) {
    const photos = parts.filter((p) => p.is === 'Photo');
    if (!photos.length) throw new Error('needs a <Photo />');
    return {
      intro: toLines(opening),
      photos: await Promise.all(
        photos.map(async ({ attrs: { name, label, caption }, opening: [words] }) => ({ ...(await photoNamed(name)), label, caption, text: words?.text })),
      ),
      earlier,
      later,
    };
  },
};
