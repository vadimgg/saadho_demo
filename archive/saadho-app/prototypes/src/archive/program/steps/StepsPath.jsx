import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { whenOf } from '../../../components/program/steps/stepDays.js';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './steps-path.css';

// The dabs of the brush that are the path from one step to the next: footsteps, few enough
// to read as a way walked rather than a dotted rule
const TRAIL = 3;

/**
 * Steps as a path to a lit lamp (Journey's mountain light, which you can see from the first
 * scene and walk toward the whole game): the steps stand on one centred axis, each at its
 * brush marker, with its time in small capitals over it (Aman's itineraries: Day 1, Days 1 – 42,
 * Sundays…), its title in the serif and its words beneath. The last step is the destination:
 * its marker (a flame, unless the content keys it otherwise) is drawn larger and lit as soon as
 * the path comes into view, and breathes (the diya's light, as on the invitation's clay). As
 * the reader comes to each step, the path down to it from the one before is put down in dabs
 * of the brush, one after another like footsteps, and then its marker, so the path is walked
 * toward the light. On a laptop the path runs across, left to right, to the flame at its end.
 * A step's marker is its `mark` (a dot by default), in clay where it falls on days of its own,
 * in ink where it runs through the span. A step that runs through the span says how long it
 * takes (`duration`); one with a `label` says it in the label's place. Same props as
 * StepsPlain, plus `span` for the times.
 */
export function StepsPath({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const rows = useRef([]);
  const list = useRef(null);
  const { reached, from } = useWalk(rows);
  const seen = useInView(list, 0.05);
  const last = steps.length - 1;
  const way = (
      <div className="steps-path__way">
        <ol ref={list} className="steps-path__steps" style={{ '--n': steps.length, '--from': from, '--dabs': TRAIL }}>
          {steps.map((s, i) => {
            const goal = i === last;
            const when = s.label ?? whenOf(s, span);
            return (
              <li
                key={i}
                ref={(el) => (rows.current[i] = el)}
                className={cx('steps-path__step', goal && 'steps-path__step--goal')}
                style={{ '--i': i }}
              >
                {i > 0 && (
                  <span className="steps-path__trail" aria-hidden="true">
                    {Array.from({ length: TRAIL }, (_, k) => (
                      <span key={k} className="steps-path__dab" style={{ '--k': k }}>
                        <Ornament name="dot" drawn={i < reached} />
                      </span>
                    ))}
                  </span>
                )}
                <span className="steps-path__mark" aria-hidden="true">
                  {goal && (
                    <span className="steps-path__glow">
                      <Lamplight lit={seen} />
                    </span>
                  )}
                  <Ornament
                    className={cx('steps-path__marker', !s.on && 'steps-path__marker--span')}
                    name={s.mark ?? (goal ? 'flame' : 'dot')}
                    drawn={goal ? seen : i < reached}
                  />
                </span>
                {when && <p className="steps-path__when t-label">{when}</p>}
                <h3 className="steps-path__title t-statement-m">{s.title}</h3>
                {s.text && <p className="steps-path__text t-body">{s.text}</p>}
                {s.duration && <p className="steps-path__time t-body">{s.duration}</p>}
              </li>
            );
          })}
        </ol>
      </div>
  );
  return (
    <Section id={id} surface="sand" column={false} className="steps-path">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      {way}
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-path__note t-body-s">{note}</p>}
    </Section>
  );
}
