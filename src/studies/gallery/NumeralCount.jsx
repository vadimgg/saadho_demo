import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { StepButton } from '#components/StepButton.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useNumeralCount } from './useNumeralCount.js';
import './numeral-count.css';

/**
 * Where the reader is in the numeral window gallery (GalleryWindowNumeral), set as a numeral
 * between the two brush arrows, well apart from them:  ←   03 ⁓ 06   →
 * The photo on show is the numeral, large in the serif and in the night's gold; a short
 * stroke of the brush, then how many there are, small and quieter. The figures keep one
 * width, so nothing shifts as they change.
 *
 * Changing, only the digits that change roll, each in its own place, up as the reader goes
 * on and down as they go back (the tens stay still from 03 to 04), and the stroke is painted
 * again under the new number (useNumeralCount). Reduced motion: the digits crossfade, and the
 * stroke fades in rather than being wiped on.
 * The figures are for the eye: the gallery tells a screen reader where it is (its slide's
 * label, GalleryStatus).
 *
 * at, count: the photo on show (from 0), and how many there are
 * dir:       which way the last move went (1 on, -1 back), so the digits roll that way
 * onStep:    (dir) => void, dir -1 or 1
 * onHint:    (dir) => void: the way of the arrow under a mouse or a keyboard's focus (-1 or 1),
 *            0 once neither, so the photo it would bring can be hinted at
 * ready:     whether the gallery has arrived, so the stroke is painted on
 */
export function NumeralCount({ at, count, dir, onStep, onHint, ready, className }) {
  const digitsRef = useRef(null);
  const ruleRef = useRef(null);
  const places = Math.max(2, String(count).length);
  const { cells, drawn } = useNumeralCount(digitsRef, ruleRef, { value: at + 1, places, dir, ready });
  const atStart = at === 0;
  const atEnd = at === count - 1;

  // An arrow under a mouse, or a keyboard's focus, says which way it goes
  const hinting = (way) => ({
    onPointerEnter: (e) => e.pointerType === 'mouse' && onHint(way),
    onPointerLeave: () => onHint(0),
    onFocus: (e) => e.target.matches(':focus-visible') && onHint(way),
    onBlur: () => onHint(0),
  });

  return (
    <div className={cx('numeral-count', className)}>
      <StepButton dir={-1} label="Previous" onClick={() => onStep(-1)} disabled={atStart} {...hinting(-1)} />
      <p className="numeral-count__figures" aria-hidden="true">
        <span ref={digitsRef} className="numeral-count__at t-statement-l">
          {cells.map((glyphs, p) => (
            <span key={p} className="numeral-count__place">
              {glyphs.map((g) => (
                <span
                  key={g.key}
                  className={cx('numeral-count__digit', g.fresh && 'is-fresh', g.leaving && 'is-leaving')}
                  style={g.roll ? { '--roll': g.roll } : undefined}
                >
                  {g.d}
                </span>
              ))}
            </span>
          ))}
        </span>
        <span ref={ruleRef} className="numeral-count__rule">
          <Ornament className="numeral-count__stroke" name="rule-s" drawn={drawn} />
        </span>
        <span className="numeral-count__of t-label">{String(count).padStart(places, '0')}</span>
      </p>
      <StepButton dir={1} label="Next" onClick={() => onStep(1)} disabled={atEnd} {...hinting(1)} />
    </div>
  );
}
