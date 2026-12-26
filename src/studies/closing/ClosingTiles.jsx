import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Quote } from '#components/Quote.jsx';
import './closing-tiles.css';

/**
 * A program page's last word as a few tiles laid on the paper, each holding one thing to take
 * away, as a well-made product page ends on a few small panels rather than one banner. The first
 * and largest is the invitation, a sheet a shade lighter than the page: the content's marker
 * put down at its head, the line in the title's voice, its note, and the call at its foot.
 * Beside it, flat tiles of the sand set into the page: the quiet line under the call (the
 * deadline), and Gurudev's words, signed under the brush. On a laptop (a container query from
 * 48rem) the invitation takes the left and the others stack on its right; on a phone, one
 * under another. Only the tiles the content fills are laid: with neither a deadline nor his
 * words, the invitation is one sheet, centred.
 *
 * The tiles come up one after another as the close comes into view, and the marker is put
 * down (useArrival); passed unseen, they simply lie there.
 *
 * text, note?, cta?, after?, quote?: as ClosingCall; mark?: 'dot' | 'drop' | 'flame'
 * (icons/Ornament), put down unlit. A painting is not set: the page's paintings are its own,
 * and the close hands the stage to the footer's.
 */
export function ClosingTiles({ text, note, cta, after, quote, mark }) {
  const ref = useRef(null);
  const laid = useArrival(ref, 0.3);
  // How many tiles lie beside the invitation, and each tile's turn to be laid
  const sides = Boolean(after) + Boolean(quote);
  const wordAt = after ? 2 : 1;
  return (
    <section className="closing-tiles">
      <div className="container closing-tiles__frame">
        <div
          ref={ref}
          className={cx('closing-tiles__grid', `closing-tiles__grid--${sides}`, laid.arrived && 'is-laid')}
          data-arrived={laid.still ? 'still' : undefined}
        >
          <div className="closing-tiles__tile closing-tiles__tile--call" style={{ '--i': 0 }}>
            {mark && <Ornament className="closing-tiles__mark" name={mark} drawn={laid.arrived} />}
            <p className="closing-tiles__text t-title">{text}</p>
            {note && <p className="closing-tiles__note t-body">{note}</p>}
            {cta && (
              <div className="closing-tiles__cta">
                <Button href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>
              </div>
            )}
          </div>
          {after && (
            <div className="closing-tiles__tile closing-tiles__tile--after" style={{ '--i': 1 }}>
              <Ornament className="closing-tiles__mark" name="dot" drawn={laid.arrived} />
              <p className="closing-tiles__after t-lede">{after}</p>
            </div>
          )}
          {quote && (
            <div className="closing-tiles__tile closing-tiles__tile--word" style={{ '--i': wordAt }}>
              <Ornament className="closing-tiles__mark" name="bead" drawn={laid.arrived} />
              <Quote className="closing-tiles__quote" quote={quote.text} name={quote.name} size="m" sign="brush" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
