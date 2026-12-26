import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Quote } from '#components/Quote.jsx';
import './closing-horizon.css';

/**
 * A program page's last word laid out along a horizon, in type alone: one long stroke of the
 * brush drawn across the page, as the line where the land meets the sky, then the words under
 * it, read from one edge. On a laptop they lie in two fields under the stroke: the line in the
 * title's voice and its note on the left, the call on the right, level with the line, the
 * quiet line under the call and Gurudev's words after it, signed under the brush. On a phone,
 * one after another down the same edge. So the close is a calm, wide line at rest, and the
 * painted footer's own horizon, the valley, follows it.
 *
 * The stroke is painted on once, the way the brush went, as the close comes into view
 * (useArrival); passed unseen, it simply stands.
 *
 * text, note?, cta?, after?, quote?: as ClosingCall. No marker and no painting: it is type and
 * the one stroke, and the page's pictures are its own.
 */
export function ClosingHorizon({ text, note, cta, after, quote }) {
  const ref = useRef(null);
  const painted = useArrival(ref, 0.5);
  return (
    <section className="closing-horizon">
      <div className="container closing-horizon__frame">
        <div ref={ref} className="closing-horizon__spread" data-arrived={painted.still ? 'still' : undefined}>
          <Ornament className="closing-horizon__stroke" name="rule-l" stretch drawn={painted.arrived} />
          <div className="closing-horizon__say">
            <p className="closing-horizon__text t-title">{text}</p>
            {note && <p className="closing-horizon__note t-lede">{note}</p>}
          </div>
          {(cta || after || quote) && (
            <div className="closing-horizon__act">
              {cta && (
                <div className="closing-horizon__cta">
                  <Button href={cta.href} iconAfter={<ArrowIcon />}>
                    {cta.label}
                  </Button>
                </div>
              )}
              {after && <p className="closing-horizon__after t-body-s">{after}</p>}
              {quote && <Quote className="closing-horizon__quote" quote={quote.text} name={quote.name} size="s" sign="brush" />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
