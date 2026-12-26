import { z } from 'astro/zod';
import { paintingNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn, noteIn } from '../call.js';

/** An amount the step asks for, <Figure value="₹13000/sadhak" label="…" />: the amount, and from
    its first slash on, whom or what it is for, which is set smaller. A value with no slash is all
    amount. */
function figureOf(part) {
  if (!part) return undefined;
  const { value, label } = part.attrs;
  const [, amount, per] = value.match(/^([^/]*)(.*)$/s);
  return { amount, per, label };
}

/** Steps taken in order towards an outcome: each ### a step, "### Step 1 | Submit Your Intent". */
export const process = {
  name: 'Process',
  designs: {
    // On one line of the brush, over the painting behind the whole section
    'line-misty': { ground: true },
    // The same line on the plain page, standing on one centred axis on a phone
    'line-centred': { stacked: 'centred' },
  },
  attrs: { painting: z.string().optional() },
  holds: { opening: Infinity, items: 1, itemParts: { Figure: 1 }, parts: { Cta: 1, Note: 1 } },
  async read({ opening, items, parts }, { painting }, page) {
    if (!items.length) throw new Error('needs a step: a line that starts with ###');
    return {
      intro: toLines(opening),
      steps: items.map((s) => ({
        title: s.text,
        label: s.label,
        text: s.paragraphs[0]?.text,
        figure: figureOf(s.parts.find((p) => p.is === 'Figure')),
      })),
      cta: await callIn(parts, page),
      note: noteIn(parts),
      backdrop: painting && (await paintingNamed(painting)),
    };
  },
};
