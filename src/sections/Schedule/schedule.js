import { z } from 'astro/zod';
import { callIn, noteIn } from '../call.js';

/**
 * When it happens: a <Batch> for each group, and in it a ### for each session,
 * "### Day 1 | The Initiation", with <Session on="2027-02-13" from="06:30" to="08:00" /> under it
 * (a few days: on="2027-02-21, 2027-02-28").
 */
export const schedule = {
  name: 'Schedule',
  designs: {
    // Led by its days, on the paper
    'days-light': {},
  },
  attrs: {
    // The zone the times are in: its offset from UTC, and its name
    offset: z.string().regex(/^[+-]\d{2}:\d{2}$/, 'is like "+05:30"'),
    zone: z.string(),
    // What the reader's own time is called beside it, and the choice of batch, for screen readers
    yours: z.string().default('your time'),
    batchesLabel: z.string().default('Batches'),
  },
  holds: { parts: { Batch: Infinity, Cta: 1, Note: Infinity } },
  async read({ parts }, { offset, zone, yours, batchesLabel }, page) {
    const batches = parts.filter((p) => p.is === 'Batch');
    if (!batches.length) throw new Error('needs a <Batch>');
    const ids = batches.map((b) => b.attrs.id);
    if (new Set(ids).size < ids.length) throw new Error('has two batches of one id: each has its own');
    if (parts.filter((p) => p.is === 'Note' && !p.attrs.label).length > 1) throw new Error('has two <Note> without a label, and can show one at its foot');
    return {
      zone: { offset, label: zone, yours },
      batches: batches.map(({ attrs: { id, label, lang, timeLabel, timeHref }, items }) => ({
        id,
        label,
        lang,
        // Where a reader can work out their own time
        localTime: timeLabel && timeHref ? { label: timeLabel, href: timeHref } : undefined,
        sessions: items.map((s) => {
          const when = s.parts.find((p) => p.is === 'Session')?.attrs;
          if (!when) throw new Error(`has the session "${s.text}", which needs its <Session on="…" from="…" />`);
          return {
            name: s.text,
            day: s.label,
            text: s.paragraphs[0]?.text,
            ...when,
          };
        }),
      })),
      batchesLabel,
      cta: await callIn(parts, page),
      note: noteIn(parts),
      // Longer notes, each with a line that opens it: <Note label="In a time zone where…?">
      notes: parts.filter((p) => p.is === 'Note' && p.attrs.label).map((n) => ({ label: n.attrs.label, text: n.opening[0]?.text })),
    };
  },
};
