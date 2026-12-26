import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Quote } from '#components/Quote.jsx';
import './closing-facing.css';

/**
 * A program page's last word in two voices facing each other across one stroke of the brush
 * drawn down the middle of the page, as the names at a film's end face each other across its
 * middle: what is said on the left, set against the stroke from its right edge; the invitation
 * on the right, read from the stroke. The said is Gurudev's words, signed under the brush; the
 * invitation, its line in the title's voice, its note, the call and the quiet line under it.
 * Without his words, the line itself is said on the left, and its note and call answer it.
 * Everything gathers at the middle, so the close is narrow and still, and the painted valley
 * opens wide beneath it.
 *
 * On a laptop (a container query from 48rem) the two sides face each other across the stroke
 * laid down between them; on a phone, the said is set from the right edge and signed off there
 * with a short stroke (his words with their own), and the invitation from the left under it,
 * so the two still face each other, across the room between them.
 *
 * As the close comes into view (useArrival) the stroke is drawn, from the top, and the two
 * sides come in to it, a little, from either side; passed unseen, they simply stand.
 *
 * text, note?, cta?, after?, quote?: as ClosingCall. No marker and no painting: it is type
 * and the one stroke, and the page's pictures are its own.
 */
export function ClosingFacing({ text, note, cta, after, quote }) {
  const ref = useRef(null);
  const met = useArrival(ref, 0.5);
  const line = <p className="closing-facing__text t-title">{text}</p>;
  // Something to answer what is said: without it, the said stands alone, on the middle
  const answered = Boolean(quote || note || cta || after);
  return (
    <section className="closing-facing">
      <div className="container closing-facing__frame">
        <div
          ref={ref}
          className={cx('closing-facing__spread', !answered && 'closing-facing__spread--alone', met.arrived && 'is-met')}
          data-arrived={met.still ? 'still' : undefined}
        >
          <div className="closing-facing__said">
            {quote ? (
              <Quote className="closing-facing__quote" quote={quote.text} name={quote.name} size="l" align="end" sign="brush" />
            ) : (
              line
            )}
          </div>
          {answered && (
            <>
              <div className="closing-facing__axis" aria-hidden="true">
                <Ornament className="closing-facing__stroke closing-facing__stroke--down" name="rule-l" stretch="down" drawn={met.arrived} />
                {/* On a phone, the said signed off at its edge; his words sign themselves */}
                {!quote && <Ornament className="closing-facing__stroke closing-facing__stroke--across" name="rule-m" drawn={met.arrived} />}
              </div>
              <div className="closing-facing__answer">
                {quote && line}
                {note && <p className="closing-facing__note t-lede">{note}</p>}
                {cta && (
                  <div className="closing-facing__cta">
                    <Button href={cta.href} iconAfter={<ArrowIcon />}>
                      {cta.label}
                    </Button>
                  </div>
                )}
                {after && <p className="closing-facing__after t-body-s">{after}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
