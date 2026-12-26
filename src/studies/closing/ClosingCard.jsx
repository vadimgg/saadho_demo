import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { ClosingMark } from '#sections/Closing/ClosingMark.jsx';
import './closing-card.css';

/**
 * A program page's last word as one card on the paper: the whole invitation held together, a
 * sheet a shade lighter than the page, as the page's other cards are (no frame, no border
 * drawn on it), and lit from its head. There the content's marker is lit (ClosingMark: the
 * flame, its lamp's light coming up over the top of the sheet), then the line in the title's
 * voice, its note, the call and the quiet line under it. Under the card, on the page itself,
 * Gurudev's words sign the page off, signed under a stroke of the brush; then the paper runs on
 * into the painted footer's sky.
 *
 * It follows the night of the questions, so it is light and low: a sheet laid on the paper, not
 * a block of its own colour. Without a quote, the card is the close.
 *
 * text, note?, cta?, after?, quote?: as ClosingCall; mark?: 'dot' | 'drop' | 'flame'
 * (icons/Ornament). A painting is not set: the page's paintings are its own, and the close
 * hands the stage to the footer's.
 */
export function ClosingCard({ text, note, cta, after, quote, mark }) {
  return (
    <section className="closing-card">
      <div className="container closing-card__frame">
        <div className="closing-card__card">
          {mark && <ClosingMark className="closing-card__mark" mark={mark} />}
          <p className="closing-card__text t-title">{text}</p>
          {note && <p className="closing-card__note t-body">{note}</p>}
          {cta && (
            <div className="closing-card__cta">
              <Button href={cta.href} iconAfter={<ArrowIcon />}>
                {cta.label}
              </Button>
            </div>
          )}
          {after && <p className="closing-card__after t-body-s">{after}</p>}
        </div>
        {quote && (
          <Quote className="closing-card__quote" quote={quote.text} name={quote.name} size="m" align="center" sign="brush" />
        )}
      </div>
    </section>
  );
}
