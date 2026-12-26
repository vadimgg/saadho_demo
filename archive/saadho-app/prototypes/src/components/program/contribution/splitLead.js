// Sentences, as the browser's own rules find them (so "Rs. 13,000" or "e.g." do not end one).
// Made once: the reader's language is the page's
const SENTENCES = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'sentence' }) : null;

/**
 * A line of the content split after its first sentence, so a design can let that sentence lead
 * and set the rest under it: each of the contribution's lines says one thing and then what
 * follows from it ("places are limited…" / "Registrations will close…"). The words are the
 * content's own, unchanged; only where they break is chosen.
 *
 * Returns [lead, rest]: rest is '' when the line is one sentence, or where the browser cannot
 * find sentences (then the whole line leads).
 */
export function splitLead(text) {
  if (!SENTENCES) return [text, ''];
  const first = SENTENCES.segment(text)[Symbol.iterator]().next().value;
  if (!first) return [text, ''];
  return [first.segment.trim(), text.slice(first.index + first.segment.length).trim()];
}
