import { getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { photoNamed } from '#lib/images.js';
import { texts, toLines } from '#lib/readSection.js';

/** Points to another page of the site: its title and first fact are taken from that page. */
export const related = {
  name: 'Related',
  designs: {
    // A sheet with the page's photograph on one side and the words on the other
    sheet: {},
  },
  attrs: {
    // The other page, by its file in content/pages: programs/panchakshari
    page: z.string(),
    // The link's words
    link: z.string(),
    photo: z.string().optional(),
    // The line that stands out, as a small tag
    note: z.string().optional(),
  },
  // The first paragraph opens it, the rest follow in the strong weight
  async read({ opening }, { page, link, photo, note }) {
    const other = await getEntry('pages', page);
    if (!other) throw new Error(`points to the page "${page}", but there is no content/pages/${page}.mdx`);
    return {
      lede: toLines(opening.slice(0, 1)),
      body: texts(opening.slice(1)),
      note,
      page: {
        title: other.data.title,
        href: `/${page}`,
        label: link,
        text: other.data.facts[0]?.value,
        photo: photo && (await photoNamed(photo)),
      },
    };
  },
};
