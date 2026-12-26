import { cx } from '../lib/cx.js';
import './fact-strip.css';

/**
 * Facts on one hairline, each the same shape: a value and one quiet line under it.
 * facts: [{ label, value, sub }]. The labels are for screen readers only; a fact without a
 *   value is left out.
 * arrive: it arrives as the page opens: its hairline is drawn, then the facts come one after
 *   another (the parent sets when, --arrive, and may hold it, --arrive-play: paused).
 * aria-label: what the facts are about, as a whole.
 */
export function FactStrip({ facts, arrive = false, className, 'aria-label': label }) {
  return (
    <dl className={cx('fact-strip', arrive && 'fact-strip--arrive', className)} aria-label={label}>
      {facts
        .filter((f) => f?.value)
        .map((f, i) => (
          <div key={i} style={{ '--i': i }}>
            <dt className="visually-hidden">{f.label}</dt>
            <dd className="fact-strip__value t-statement-s">{f.value}</dd>
            {f.sub && <dd className="fact-strip__sub t-meta">{f.sub}</dd>}
          </div>
        ))}
    </dl>
  );
}
