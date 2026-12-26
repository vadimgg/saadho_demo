import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { StepFigure } from './StepFigure.jsx';
import { figureOf } from './stepCalendar.js';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './steps-almanac.css';

/**
 * Steps as an almanac: a ledger of the days, as a printed programme or a retreat's itinerary
 * sets them (Aman's day by day; the big numerals of a lookbook's looks; a game's stat sheet,
 * where the numbers are what you read first). Each step is a row between fine rules, led by
 * when it happens set large (StepFigure: "Day 1", "Days 1–42", "5 Sundays", "6 March") with
 * its dates under it, then its title in the serif and its words, read from the left. On a
 * phone the figure heads its row; with room, it stands in a column of its own, so the numbers
 * read down the page at a glance. The last step is the goal: a flame (its marker, unless the
 * content keys it otherwise) stands before its figure and is lit, its light pooling round it.
 * Rows rise into place as the reader comes to them, one after another (useWalk). Same props
 * as StepsPlain, plus `span` for the figures.
 */
export function StepsAlmanac({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="steps-almanac">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="steps-almanac__ledger">
        <ol className="steps-almanac__steps" style={{ '--from': from }}>
          {steps.map((s, i) => {
            const goal = i === last && last > 0;
            const read = i < reached;
            return (
              <li
                key={i}
                ref={(el) => (rows.current[i] = el)}
                className={cx('steps-almanac__step', goal && 'steps-almanac__step--goal', read && 'is-reached')}
                style={{ '--i': i }}
              >
                <StepFigure
                  className="steps-almanac__figure"
                  figure={figureOf(s, span)}
                  mark={
                    goal && (
                      <span className="steps-almanac__lamp" aria-hidden="true">
                        <span className="steps-almanac__glow">
                          <Lamplight lit={read} />
                        </span>
                        <Ornament className="steps-almanac__flame" name={s.mark ?? 'flame'} drawn={read} />
                      </span>
                    )
                  }
                />
                <h3 className="steps-almanac__title t-statement-m">{s.title}</h3>
                {s.text && <p className="steps-almanac__text t-body-s">{s.text}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-almanac__note t-body-s">{note}</p>}
    </Section>
  );
}
