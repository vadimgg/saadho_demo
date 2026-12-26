import { cx } from '#lib/cx.js';
import './invocation.css';

/**
 * A sacred syllable in Devanagari, set as a figure and written on from left to right, as a hand
 * writes it, in the colour around it. Read aloud as Sanskrit (lang), since it is words, not
 * decoration.
 *
 * written: when to write it. The parent sizes it with --type-display-size, may delay it with --delay
 *          and pace it with --invocation-write (a duration and a curve).
 */
export function Invocation({ text, written, className }) {
  return (
    <p className={cx('invocation', className)} lang="sa">
      <span className={cx('invocation__line t-display', written && 'is-written')}>{text}</span>
    </p>
  );
}
