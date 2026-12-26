import { imageNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn } from '../call.js';

/** A few things told one by one: each ### its name, "### Awakening of *Devotion*", then its words. */
export const list = {
  name: 'List',
  designs: {
    // A carousel on the night, each with its icon lit in gold
    'gold-lit': { figure: 'gold', glow: true },
  },
  attrs: {},
  async read({ opening, items, parts }, attrs, page) {
    if (!items.length) throw new Error('needs an item: a line that starts with ###');
    const outro = parts.find((p) => p.is === 'Outro');
    return {
      intro: toLines(opening),
      items: await Promise.all(
        items.map(async (it) => {
          // <Icon name="gold-harmony" emblem="sangha" />: its gold icon, and the brush emblem that
          // stands for it where a design draws those
          const icon = it.parts.find((p) => p.is === 'Icon')?.attrs;
          return {
            text: it.paragraphs[0]?.text,
            name: it.text,
            lead: it.lead || undefined,
            emblem: icon?.emblem,
            gold: icon?.name && (await imageNamed(icon.name)).src,
          };
        }),
      ),
      outro: outro && toLines(outro.opening),
      cta: await callIn(parts, page),
    };
  },
};
