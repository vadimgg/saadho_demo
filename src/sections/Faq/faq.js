import { z } from 'astro/zod';

/** Questions and answers: each ### a question, the paragraph under it the answer. */
export const faq = {
  name: 'Faq',
  designs: {
    // Asked one at a time on a card, on the night
    'ask-dark': { surface: 'night' },
  },
  attrs: {
    // The control that lays every answer out at once, and takes them back
    showAll: z.string().default('Show all answers'),
    hideAll: z.string().default('Hide all answers'),
  },
  holds: { items: 1, links: true },
  read({ items }, { showAll, hideAll }) {
    if (!items.length) throw new Error('needs a question: a line that starts with ###');
    return {
      items: items.map((q) => {
        if (!q.paragraphs.length) throw new Error(`has the question "${q.text}" without its answer: a paragraph under it`);
        return { q: q.text, a: q.paragraphs[0].rich };
      }),
      showAll,
      hideAll,
    };
  },
};
