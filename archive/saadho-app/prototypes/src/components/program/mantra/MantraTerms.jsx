import { cx } from '../../../lib/cx.js';
import './mantra-terms.css';

/**
 * What a mantra's name means, word by word, as a ruled strip: each word over its meaning in
 * equal columns between fine rules, as a spec sheet sets its figures (Teenage Engineering's),
 * so the name reads as one line of three parts. Shared by the mantra's designs; nothing
 * without terms.
 *
 * align: 'center' (default) | 'start': each word over its meaning from the column's left edge, so
 *        the strip shares the edge of text set from the left.
 */
export function MantraTerms({ terms, align = 'center', className }) {
  if (!terms?.length) return null;
  return (
    <dl className={cx('mantra-terms', align === 'start' && 'mantra-terms--start', className)}>
      {terms.map((t, i) => (
        <div key={i} className="mantra-terms__term">
          <dt className="mantra-terms__word t-statement-s">{t.word}</dt>
          <dd className="mantra-terms__meaning t-label">{t.meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
