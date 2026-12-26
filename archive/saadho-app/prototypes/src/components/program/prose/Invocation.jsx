import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import './invocation.css';

// Each size is a role a step up from the Latin it stands with (invocation.css)
const ROLE = { m: 't-statement-m', l: 't-statement-l', xl: 't-title', xxl: 't-display' };

/**
 * A short sacred line in Devanagari (a mantra between its dandas, ॥ … ॥), set as an ornament
 * of the passage and written on from left to right, as a hand writes it, in the colour around
 * it. Read aloud as Sanskrit (lang), since it is words, not decoration.
 *
 * written: when to write it. Left out, it writes itself as it comes into view; true / false
 *          lets the parent decide (after an emblem is painted). The parent may delay it with
 *          --delay, and pace it with --invocation-write (a duration and a curve).
 * Archive: `lang` and size 'l' serve the archived schedule and list designs, whose tags are Hindi
 * words (src/archive/program/schedule/: ScheduleBand, ScheduleRows, ScheduleSky; list/: ListCards,
 * ListDeck, ListWords); the live uses are Sanskrit lines, sizes 'm' and 'xxl'.
 * size:    'm' (a line) | 'l' (a single word that leads, as a list's tags do) | 'xl' (a
 *          syllable set as a figure: the title's size) | 'xxl' (the largest: the display's)
 * lang:    'sa' (Sanskrit, a mantra) | 'hi' (a Hindi word)
 */
export function Invocation({ text, written, size = 'm', lang = 'sa', className }) {
  const ref = useRef(null);
  const auto = written === undefined;
  const seen = useInView(ref, 0.8);
  return (
    <p ref={auto ? ref : undefined} className={cx('invocation', className)} lang={lang}>
      <span className={cx('invocation__line', ROLE[size] ?? ROLE.m, (auto ? seen : written) && 'is-written')}>{text}</span>
    </p>
  );
}
