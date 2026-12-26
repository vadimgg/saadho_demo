import { cx } from '#lib/cx.js';
import './fact-strip.css';

/**
 * Facts on one hairline, each the same shape: a value and one quiet line under it.
 * facts: [{ label, value, sub }]. The labels are for screen readers only; a fact without a
 *   value is left out.
 * align: how the words over it stand. 'start' (the default): the facts are spread from edge to
 *   edge. 'centre': each is centred, and the row is balanced about the middle of its line.
 * arrive: it arrives as the page opens: its hairline is drawn, then the facts come one after
 *   another (the parent sets when, --arrive, and may hold it, --arrive-play: paused).
 * aria-label: what the facts are about, as a whole.
 */
export function FactStrip({ facts, align = 'start', arrive = false, className, 'aria-label': label }) {
  const shown = facts.filter((f) => f?.value);
  return (
    <dl className={cx('fact-strip', align === 'centre' && 'fact-strip--centred', arrive && 'fact-strip--arrive', className)} aria-label={label}>
      {shown.map((f, i) => {
        // The fact as far from the other end, whose room this one keeps too (fact-strip.css)
        const facing = align === 'centre' ? shown[shown.length - 1 - i] : undefined;
        return (
          <div key={i} style={{ '--i': i }} data-facing-value={facing?.value} data-facing-sub={facing?.sub}>
            <dt className="visually-hidden">{f.label}</dt>
            <dd className="fact-strip__value t-statement-s">{f.value}</dd>
            {f.sub && <dd className="fact-strip__sub t-meta">{f.sub}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
