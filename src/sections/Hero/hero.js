import { z } from 'astro/zod';
import { photoNamed } from '#lib/images.js';

/** The page's opening: its title (the page's own), a line under it, a photograph and its facts. */
export const hero = {
  name: 'Hero',
  titled: false,
  designs: {
    // The words on the left, beside the photo's subject, the page's call under them
    left: {},
    // The words centred low over the photo's dark foot, and no call: it waits further down the page
    centred: { align: 'centre', call: false },
  },
  attrs: {
    photo: z.string(),
    // A brush mark painted on over the title (Ornament's names)
    mark: z.string().optional(),
    byline: z.string().optional(),
    // A phone's shorter line, so the words stand clear of the face
    ledeNarrow: z.string().optional(),
  },
  async read({ opening }, { photo, mark, byline, ledeNarrow }, page) {
    const [lede] = opening;
    return {
      content: { photo: await photoNamed(photo), mark, title: page.title, byline, lede: lede?.text, ledeAccent: lede?.em, ledeNarrow },
      cta: page.cta,
      facts: page.facts,
      factsLabel: page.factsLabel,
    };
  },
};
