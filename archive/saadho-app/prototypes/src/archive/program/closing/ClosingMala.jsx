import { useRef } from 'react';
import { useInView, useNow } from '../../../lib/hooks.js';
import { Button } from '../../../components/Button.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { daysUntil, inDays } from './closingDays.js';
import './closing-mala.css';

// The count of days left is a day's count: checked again each hour, never ticking
const RECOUNT = 60 * 60 * 1000;

/**
 * A program page's last word as an invitation held at night: a sheet of the dark evening
 * (bark) laid on the paper, so the page still runs on into the painted footer on bare paper.
 * On it the practice's days are strung as a mala, one bead a day, in a ring around the
 * content's brush marker. As the sheet comes into view the beads are told one by one from the
 * top, clockwise, as a mala is counted, and when the round is complete the flame at its centre
 * is put down and lit, its light coming up on the dark and breathing (Lamplight, added to the
 * ground). Beside the figure on a laptop, under it on a phone: the line, a quiet note, the
 * call, and how long is left before the deadline, counted from the viewer's own today and
 * gone once it has passed.
 *
 * text, note?, cta?, mark?: as ProgramClosing.
 * days?:     how many days the practice runs: the beads of the ring (without it, no ring).
 * deadline?: { on: ISO date, label }: the label is followed by the days left in words
 *            ("Registration closes" + "in 37 days").
 */
export function ClosingMala({ text, note, cta, mark, days, deadline }) {
  const ref = useRef(null);
  const told = useInView(ref, 0.6);
  const now = useNow(RECOUNT);
  const left = deadline ? daysUntil(deadline.on, now) : -1;
  const figure = Boolean(days || mark);
  return (
    <section className="closing-mala">
      <div className="container">
        <div className="closing-mala__sheet">
          <div className="closing-mala__inner">
            {figure && (
              <div ref={ref} className="closing-mala__figure" style={{ '--n': days ?? 0 }} aria-hidden="true">
                {mark === 'flame' && <Lamplight className="closing-mala__light" lit={told} blend="add" />}
                {Array.from({ length: days ?? 0 }, (_, i) => (
                  <span key={i} className="closing-mala__bead" style={{ '--i': i }}>
                    <Ornament name="dot" drawn={told} />
                  </span>
                ))}
                {mark && <Ornament className="closing-mala__mark" name={mark} drawn={told} />}
              </div>
            )}
            <div className="closing-mala__words">
              <p className="closing-mala__text t-statement-l">{text}</p>
              {note && <p className="closing-mala__note t-body">{note}</p>}
              {cta && (
                <div className="closing-mala__cta">
                  <Button href={cta.href} iconAfter={<ArrowIcon />}>
                    {cta.label}
                  </Button>
                </div>
              )}
              {left >= 0 && (
                <p className="closing-mala__left t-meta">
                  <Ornament className="closing-mala__left-mark" name="dot" />
                  {deadline.label} {inDays(left)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
