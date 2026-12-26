import { Fragment } from 'react';
import { cx } from '#lib/cx.js';
import { withAccent } from '#lib/withAccent.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import './quote.css';

// A sentence ends at . ! or ?, perhaps followed by a closing quote mark
const SENTENCE_END = /(?<=[.!?][”’"]?)\s+/;

/**
 * Someone's words and their name (after a short line): a seeker's, or Gurudev's. Line
 * breaks in `quote` become paragraphs. It takes the text colour of where it's placed.
 *
 * size:   's' | 'm' | 'l' (.t-statement-s / -m / -l) | 'highlight' (.t-highlight, the paragraph highlight)
 * align:  'start' | 'center' | 'end': centred, the name stands between two short lines; set to
 *         the end, words and name lie against the edge it faces (a voice across an axis)
 * The parent may lengthen the lines by the name with --quote-line, and colour the name and
 * its lines with --quote-name (quote.css).
 * sign:   the name is written in script (.t-signature), without the short lines
 * accent: a word, or a list of them, in the words to set in the gold (the parent's --quote-accent, else the ochre)
 * marks:  wraps the words in quotation marks (the opening one hangs in the margin)
 * read:   each sentence comes to full light as it is read, rising from a quarter lit
 * arrive: the whole voice comes up out of the page's dusk as you reach it, its name's line
 *         is drawn, and a warm light passes over it while it is read
 * The light follows the scroll where the browser can (quote.css); elsewhere it stands lit.
 * sign:   'lines' (the short lines by the name) | 'script' (the name written in script,
 *         .t-signature, without them) | 'brush': signed as a letter is, under a
 *         stroke of the brush (Ornament's sign-off; longer for size 'l'), over the name when
 *         centred or set to the end, before it otherwise. The parent may colour the stroke with
 *         --quote-rule.
 */
export function Quote({ quote, name, accent, size = 's', align = 'start', marks = false, read = false, arrive = false, sign = 'lines', className, style }) {
  const paras = quote.split('\n');
  const brush = sign === 'brush';
  const script = sign === 'script';
  const role = size === 'highlight' ? 't-highlight' : `t-statement-${size}`;
  return (
    <figure className={cx('quote', `quote--${size}`, align === 'center' && 'quote--center', align === 'end' && 'quote--end', marks && 'quote--marks', read && 'quote--read', arrive && 'quote--arrive', brush && 'quote--brush', script && 'quote--sign', className)} style={style}>
      <blockquote>
        {paras.map((p, i) => {
          const text = marks ? `${i === 0 ? '“' : ''}${p}${i === paras.length - 1 ? '”' : ''}` : p;
          const sentences = read ? text.split(SENTENCE_END) : [text];
          return (
            <p key={i} className={role}>
              {sentences.map((s, k) => (
                <Fragment key={k}>
                  {k > 0 && ' '}
                  {read ? (
                    <span className="quote__s" style={{ '--f': k / sentences.length }}>
                      {s}
                    </span>
                  ) : (
                    withAccent(s, accent, 'quote__accent')
                  )}
                </Fragment>
              ))}
            </p>
          );
        })}
      </blockquote>
      <figcaption className={script ? 't-signature' : 't-author'}>
        {brush && <Ornament className="quote__rule" name={size === 'l' ? 'rule-m' : 'rule-s'} />}
        {name}
      </figcaption>
    </figure>
  );
}
