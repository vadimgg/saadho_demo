import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useLegendLines } from './useLegendLines.js';
import './legend-lines.css';

/**
 * Words whose lines rise softly into place, one after another, each out of an invisible line
 * just under it, every time they are shown (the window legend gallery's: its title as the
 * section arrives, each photo's name as it comes to the centre; useLegendLines). It goes inside
 * the element that gives it its role and colour (the heading, the name), and holds its room
 * there, unseen, until shown.
 *
 * Rising, the words are read whole from a hidden copy while the lines the eye sees are hidden
 * from screen readers; then they are plain text again. Where they may not rise (reduced motion,
 * reached unseen) they fade in whole. When they cease to be shown they stay as they are, so
 * what holds them can fade them away, and are hidden unseen once it has.
 * When they begin and how far apart their lines come is the parent's, in custom properties
 * (legend-lines.css).
 *
 * text:  the words (a string)
 * shown: whether they are on show
 * rises: whether they may rise in lines
 */
export function LegendLines({ text, shown, rises, className }) {
  const ref = useRef(null);
  const { round, lines } = useLegendLines(ref, shown, rises);
  return (
    <span ref={ref} className={cx('legend-lines', shown && 'is-shown', lines && 'is-rising', className)}>
      {lines ? (
        <>
          <span className="visually-hidden">{text}</span>
          <span aria-hidden="true">
            {lines.map((line, i) => (
              <span key={`${round}.${i}`} className="legend-lines__line">
                <span className="legend-lines__words" style={{ '--line': i }}>
                  {line}
                </span>
              </span>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  );
}
