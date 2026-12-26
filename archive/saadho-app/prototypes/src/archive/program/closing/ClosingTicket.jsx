import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView, useNow } from '../../../lib/hooks.js';
import { Button } from '../../../components/Button.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { dayAndMonth, daysCount, daysUntil, inDays } from './closingDays.js';
import './closing-ticket.css';

// The count of days left is a day's count: checked again each hour, never ticking
const RECOUNT = 60 * 60 * 1000;

/**
 * A program page's last word as a pass to keep, the way a show's invitation is an object
 * rather than a notice: a card of paper laid on the page, with a clay stub to tear off along
 * a perforation, notched at either end. The card holds what the practice is: the content's
 * marker and how many days it runs, in small capitals, over the line and its note. The stub
 * holds what to do: the deadline, its day set large like a calendar's leaf with the month
 * and the days left beside it, and the call, across the stub on a phone. The stub under the
 * card on a phone, beside it on a laptop (a container query). It is laid down as it comes
 * into view, and the marker painted on.
 *
 * text, note?, cta?, mark?, days?, deadline?: as ClosingMala. Without a deadline (or once it
 * has passed) the stub holds the call alone.
 */
export function ClosingTicket({ text, note, cta, mark, days, deadline }) {
  const ref = useRef(null);
  const laid = useInView(ref, 0.4);
  const now = useNow(RECOUNT);
  const left = deadline ? daysUntil(deadline.on, now) : -1;
  const on = left >= 0 ? dayAndMonth(deadline.on) : null;
  const count = days ? daysCount(days) : null;
  return (
    <section className="closing-ticket">
      <div className="container closing-ticket__frame">
        <div ref={ref} className={cx('closing-ticket__card', laid && 'is-in')}>
          <div className="closing-ticket__main">
            {(mark || count) && (
              <p className="closing-ticket__head t-label">
                {mark && <Ornament className="closing-ticket__mark" name={mark} drawn={laid} />}
                {count && `${count.figure} ${count.unit}`}
              </p>
            )}
            <p className="closing-ticket__text t-statement-l">{text}</p>
            {note && <p className="closing-ticket__note t-body">{note}</p>}
          </div>
          <div className="closing-ticket__stub">
            {on && (
              <div className="closing-ticket__when">
                <p className="closing-ticket__label t-label">{deadline.label}</p>
                <p className="closing-ticket__date">
                  <span className="visually-hidden">{on.whole}</span>
                  <span className="closing-ticket__day t-display" aria-hidden="true">
                    {on.day}
                  </span>
                  <span className="closing-ticket__month t-statement-s" aria-hidden="true">
                    {on.month}
                  </span>
                </p>
                <p className="closing-ticket__left t-meta">{inDays(left)}</p>
              </div>
            )}
            {cta && (
              <div className="closing-ticket__cta">
                <Button variant="cream" href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
