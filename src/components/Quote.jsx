import { cx } from '#lib/cx.js';
import { withAccent } from '#lib/withAccent.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import './quote.css';

/**
 * Someone's words and their name (after a short line): a seeker's, or Gurudev's. Line
 * breaks in `quote` become paragraphs. It takes the text colour of where it's placed.
 *
 * size:   's' | 'm' | 'l' (.t-statement-s / -m / -l) | 'highlight' (.t-highlight, the paragraph highlight)
 * align:  'start' | 'center' | 'end': centred, the name stands between two short lines; set to
 *         the end, words and name lie against the edge it faces (a voice across an axis)
 * accent: a word, or a list of them, in the words to set in the gold (the parent's --quote-accent, else the ochre)
 * sign:   'lines' (the short lines by the name) | 'brush': signed as a letter is, under a
 *         stroke of the brush (Ornament's sign-off; longer for size 'l'), over the name when
 *         centred or set to the end, before it otherwise.
 * The parent may colour the name and its lines, and the stroke (quote.css).
 */
export function Quote({ quote, name, accent, size = 's', align = 'start', sign = 'lines', className, style }) {
  const brush = sign === 'brush';
  const role = size === 'highlight' ? 't-highlight' : `t-statement-${size}`;
  return (
    <figure className={cx('quote', `quote--${size}`, align === 'center' && 'quote--center', align === 'end' && 'quote--end', brush && 'quote--brush', className)} style={style}>
      <blockquote>
        {quote.split('\n').map((p, i) => (
          <p key={i} className={role}>
            {withAccent(p, accent, 'quote__accent')}
          </p>
        ))}
      </blockquote>
      <figcaption className="t-author">
        {brush && <Ornament className="quote__rule" name={size === 'l' ? 'rule-m' : 'rule-s'} />}
        {name}
      </figcaption>
    </figure>
  );
}
