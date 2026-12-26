import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView, useNow } from '../../../lib/hooks.js';
import { Button } from '../../../components/Button.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { daysCount, daysUntil, inDays } from './closingDays.js';
import './closing-numeral.css';

// The count of days left is a day's count: checked again each hour, never ticking
const RECOUNT = 60 * 60 * 1000;

/**
 * A program page's last word set as a poster, the way a campaign lets its type be the
 * picture: the practice's length, its figure as large as the page allows ("42"), printed
 * into the paper with its grain and its unit in small capitals under it ("days"). It is
 * first only a faint impression; as it comes into view the ink rises in it from the foot,
 * clay up into gold, as a lamp is filled. Under it on a phone, beside it on a laptop: the
 * line, its note, the call, and the days left to the deadline, led by the content's marker.
 *
 * text, note?, cta?, mark?, days?, deadline?: as ClosingMala. Without `days` there is no
 * figure, and the words stand alone.
 */
export function ClosingNumeral({ text, note, cta, mark, days, deadline }) {
  const ref = useRef(null);
  const inked = useInView(ref, 0.5);
  const now = useNow(RECOUNT);
  const left = deadline ? daysUntil(deadline.on, now) : -1;
  const count = days ? daysCount(days) : null;
  return (
    <section className="closing-numeral">
      <div className="container closing-numeral__frame">
        <div className={cx('closing-numeral__inner', count && 'closing-numeral__inner--figure')}>
          {count && (
            <p ref={ref} className={cx('closing-numeral__figure', inked && 'is-inked')}>
              <span className="closing-numeral__number">{count.figure}</span>
              <span className="closing-numeral__unit t-label">{count.unit}</span>
            </p>
          )}
          <div className="closing-numeral__words">
            <p className="closing-numeral__text t-statement-l">{text}</p>
            {note && <p className="closing-numeral__note t-body">{note}</p>}
            {cta && (
              <div className="closing-numeral__cta">
                <Button href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>
              </div>
            )}
            {left >= 0 && (
              <p className="closing-numeral__left t-meta">
                <Ornament className="closing-numeral__left-mark" name={mark ?? 'dot'} />
                {deadline.label} {inDays(left)}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
