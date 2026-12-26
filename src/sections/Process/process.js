import { z } from 'astro/zod';
import { paintingNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn, noteIn } from '../call.js';

/** An amount the step asks for, <Figure label="Contribution" value="₹13,000" unit="per sadhak" />:
    what it is, the amount, and whom or what it is for. */
function figureOf(part) {
  if (!part) return undefined;
  const { value: amount, unit, label } = part.attrs;
  return { amount, unit, label };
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
