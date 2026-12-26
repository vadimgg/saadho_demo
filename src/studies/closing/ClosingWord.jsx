import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { ClosingMark } from '#sections/Closing/ClosingMark.jsx';
import './closing-word.css';

/**
 * A program page's last word given to Gurudev: no picture, only his words, on the paper the
 * painted footer's sky follows. The content's marker is lit over them (ClosingMark: the flame
 * in its lamp's light), and his words are set large in the serif, a felt line (.t-statement-l),
 * each sentence coming to full light as it is read, signed under a stroke of the brush. Then,
 * a breath below and in the sans the page is read in, the invitation answers them: its line,
 * its note a step quieter, the call, and the quiet line under it. So the serif's voice at the
 * end is his alone, and the clay call, the only filled shape here, is the last thing before
 * the valley.
 *
 * Without words to give (a page whose close has no quote), the line takes their place and
 * their voice under the flame, and the note its lede: the plain call, set as the same one
 * voice over the quieter words.
 *
 * text, note?, cta?, after?, quote?: as ClosingCall; mark?: 'dot' | 'drop' | 'flame'
 * (icons/Ornament). A painting is not set: the page's paintings are its own, and the close
 * hands the stage to the footer's.
 */
export function ClosingWord({ text, note, cta, after, quote, mark }) {
  return (
    <section className={cx('closing-word', quote && 'closing-word--quoted')}>
      <div className="container closing-word__inner">
        {mark && <ClosingMark className="closing-word__mark" mark={mark} />}
        {quote && (
          <Quote
            className="closing-word__quote"
            quote={quote.text}
            name={quote.name}
            size="l"
            align="center"
            marks
            read
            sign="brush"
          />
        )}
        <p className={cx('closing-word__text', quote ? 't-lede' : 't-statement-l')}>{text}</p>
        {note && <p className={cx('closing-word__note', quote ? 't-body-s' : 't-lede')}>{note}</p>}
        {cta && (
          <div className="closing-word__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
        {after && <p className="closing-word__after t-body-s">{after}</p>}
      </div>
    </section>
  );
}
