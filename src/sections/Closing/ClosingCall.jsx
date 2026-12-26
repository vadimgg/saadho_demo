import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Lines } from '#sections/parts/Lines.jsx';
import { Quote } from '#components/Quote.jsx';
import './closing-call.css';

/**
 * A page's last word, on the plain paper: one short line (in the title's voice, as the page's
 * last section), a quiet note (the paragraph highlight's serif; a string, or a list of lines) and the call, with room above and below. It sits
 * between a dark section and the painted footer, so the painting's sky always follows paper.
 * text, note?, cta?: { label, href }, after?: a quiet line under the call (the deadline)
 * quote?: { text, name }: someone's words that sign the page off after the call and its line
 * mark?: something small set over the line (a program's lit flame: ProgramClosing); it spaces
 *        itself. Left out, the call is the words alone.
 */
export function ClosingCall({ text, note, cta, after, quote, mark, className }) {
  return (
    <section className={cx('closing-call', className)}>
      <div className="container closing-call__inner">
        {mark}
        <p className="closing-call__text t-title">{text}</p>
        {note && (
          <p className="closing-call__note t-highlight">
            <Lines value={note} />
          </p>
        )}
        {cta && (
          <div className="closing-call__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
        {after && <p className="closing-call__after t-body-s">{after}</p>}
        {quote && <Quote className="closing-call__quote" quote={quote.text} name={quote.name} size="s" align="center" />}
      </div>
    </section>
  );
}
