import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { describeDays, ribbonOf } from './stepCalendar.js';
import { whenOf } from '../../../components/program/steps/stepDays.js';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './steps-ribbons.css';

/**
 * Steps as cards, each carrying the whole span as a ribbon of brush dots, one a day in weeks,
 * with its own days picked out (small multiples, as a season pass's track shows the whole
 * season with your tier on it, and the final reward always in view at its end). Read down the
 * cards, the days tell the rhythm before the words do: Day 1's drop at the very start, every
 * day of the daily practice, the five Sundays spaced through it, and the flame after the last
 * week, which every ribbon shows, faint, as the goal, and the last card lights. A step's days
 * are its marker in clay (in ink for a step that runs through them all); the last card is a
 * card of the night, its flame lit. Under the ribbon, the step's time in small capitals
 * (whenOf), its title in the serif and its words, read from the left.
 * As the reader comes to a card its days are put down, first to last; cards reached together
 * follow one another (useWalk). One card to a row on a phone, two where there is room. The
 * ribbons are said in words for screen readers (describeDays). Without a span, the cards
 * alone. Same props as StepsPlain, plus `span`.
 */
export function StepsRibbons({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const cards = useRef([]);
  const { reached, from } = useWalk(cards);
  const ribbon = span && ribbonOf(span, steps);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="steps-ribbons">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      {ribbon && <p className="visually-hidden">{describeDays(span, steps)}</p>}
      <div className="steps-ribbons__deck">
        <ol className="steps-ribbons__cards" style={{ '--from': from }}>
          {steps.map((s, i) => {
            const goal = i === last && last > 0;
            const drawn = i < reached;
            const when = whenOf(s, span);
            return (
              <li
                key={i}
                ref={(el) => (cards.current[i] = el)}
                className={cx('steps-ribbons__card', goal && 'steps-ribbons__card--goal')}
                style={{ '--i': i }}
              >
                {ribbon && (
                  <div className="steps-ribbons__ribbon" aria-hidden="true">
                    {ribbon.weeks.map((week, w) => (
                      <span key={w} className="steps-ribbons__week" style={{ '--days': week.length }}>
                        {week.map((day) => {
                          const own = ribbon.own[i].has(day);
                          const state = own ? 'own' : ribbon.whole[i] ? 'whole' : 'off';
                          return (
                            <span key={day} className="steps-ribbons__day" data-state={state} style={{ '--d': day }}>
                              <Ornament name={own ? (s.mark ?? 'dot') : 'dot'} drawn={drawn} />
                            </span>
                          );
                        })}
                      </span>
                    ))}
                    {ribbon.after.map((a) => {
                      const mine = a.step === i;
                      const lamp = a.mark === 'flame';
                      return (
                        <span
                          key={a.day}
                          className={cx('steps-ribbons__after', lamp && 'steps-ribbons__after--lamp')}
                          data-state={mine ? 'own' : 'off'}
                          style={{ '--d': a.day }}
                        >
                          {lamp && mine && (
                            <span className="steps-ribbons__glow">
                              <Lamplight lit={drawn} />
                            </span>
                          )}
                          <Ornament name={a.mark} drawn={drawn} />
                        </span>
                      );
                    })}
                  </div>
                )}
                {when && <p className="steps-ribbons__when t-label">{when}</p>}
                <h3 className="steps-ribbons__title t-statement-m">{s.title}</h3>
                {s.text && <p className="steps-ribbons__text t-body-s">{s.text}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-ribbons__note t-body-s">{note}</p>}
    </Section>
  );
}
