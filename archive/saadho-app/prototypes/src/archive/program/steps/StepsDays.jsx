import { Fragment, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { calendarOf, describeDays } from './stepCalendar.js';
import './steps-days.css';

/**
 * Steps over the days they fill: the whole span at a glance, as a calendar of brush dots, one
 * a day, in rows of weeks that start on its first day (a habit tracker's grid, GitHub's
 * contribution graph), each week labelled by its date and the columns by their weekday. A
 * step's days carry its marker in clay (Day 1's drop, the Sundays' dots), and a flame is a
 * lamp: it stands gold, after the last row if it falls after the span, and is lit as the
 * calendar comes into view. Then the days fill in from the first toward it, one after another,
 * like days passing, out of their faint under-drawing. The steps follow as the calendar's key,
 * each title led by its marker. The calendar is said in words for screen readers.
 * Without a span it is the steps alone. Same props as StepsPlain, plus `span`.
 */
export function StepsDays({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const ref = useRef(null);
  const shown = useInView(ref, 0.5);
  const calendar = span && calendarOf(span, steps);
  // A step's marker; a step with no days of its own is keyed by the plain day it runs through
  const markOf = (step) => step?.mark ?? 'dot';
  return (
    <Section id={id} surface="sand" column={false} className="steps-days">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="steps-days__body">
        <div className="steps-days__layout">
          {calendar && (
            <div className="steps-days__calendar">
              <p className="visually-hidden">{describeDays(span, steps)}</p>
              <div ref={ref} className="steps-days__grid" aria-hidden="true">
                {calendar.weekdays.map((w, k) => (
                  <span key={k} className="steps-days__weekday t-label">
                    {w}
                  </span>
                ))}
                {calendar.weeks.map((week, r) => (
                  <Fragment key={r}>
                    <span className="steps-days__week t-meta">{week.label}</span>
                    {week.days.map((d, k) => {
                      if (!d) return <span key={k} />;
                      const name = d.step === undefined ? 'dot' : markOf(steps[d.step]);
                      const lamp = name === 'flame';
                      return (
                        <span
                          key={k}
                          className={cx(
                            'steps-days__day',
                            d.step !== undefined && 'steps-days__day--marked',
                            lamp && 'steps-days__day--lamp',
                          )}
                          style={{ '--d': d.day }}
                        >
                          {lamp && (
                            <span className="steps-days__glow">
                              <Lamplight lit={shown} />
                            </span>
                          )}
                          {!lamp && <Ornament className="steps-days__ghost" name={name} />}
                          <Ornament className="steps-days__mark" name={name} drawn={shown} />
                        </span>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
          )}
          <ol className="steps-days__steps">
            {steps.map((s, i) => (
              <li key={i} className="steps-days__step">
                <h3 className="steps-days__title t-statement-s">
                  {calendar && (
                    <Ornament
                      className={cx(
                        'steps-days__key',
                        s.on && 'steps-days__key--marked',
                        s.mark === 'flame' && 'steps-days__key--lamp',
                      )}
                      name={markOf(s)}
                    />
                  )}
                  {s.title}
                </h3>
                {s.text && <p className="steps-days__text t-body-s">{s.text}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-days__note t-body-s">{note}</p>}
    </Section>
  );
}
