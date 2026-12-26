import { cx } from '#lib/cx.js';
import { withAccent } from '#lib/withAccent.jsx';
import './lines.css';

/**
 * A short text that may be set over a few lines: a string, drawn as it is, or a list of lines,
 * each a string or { text, strong: true } or { text, accent: true }, each on its own, a strong one in
 * bold and an accent one in the clay, in italics. A `lead` (the line's own first words) is set in the
 * section's ink, where the rest of the line is in a colour. `tight` sets them as one paragraph, with no
 * gap between lines. Goes
 * inside the paragraph that gives it its voice (a section's opening, a list's closing words).
 */
export function Lines({ value, tight = false }) {
  if (!Array.isArray(value)) return value;
  return value.map((line, i) => (
    <span key={i} className={cx('lines__line', line.accent && 'lines__line--accent', tight && 'lines__line--tight')}>
      {line.strong ? <strong>{withAccent(line.text, line.lead, 'lines__lead')}</strong> : line.accent ? line.text : line}
    </span>
  ));
}
