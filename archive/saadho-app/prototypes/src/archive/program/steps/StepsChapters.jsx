import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { calendarOf } from './stepCalendar.js';
import { whenOf } from '../../../components/program/steps/stepDays.js';
import { useChapterStack } from './useChapterStack.js';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './steps-chapters.css';

// A chapter's index, as an editorial page numbers its parts: 01, 02 … 10
const index = (n) => String(n).padStart(2, '0');

/**
 * A step's meter: the span's days in weeks of seven from its first (calendarOf, asked about
 * this step alone), each day lit if the step falls on it, or every day if it runs through the
 * span; and the days it names after the span (the night after the last day), drawn past the
 * strip's end; pinned: whether any day in the span carries the step's marker (a step of its own
 * days that falls in the span). Returns { weeks: ({ day, lit } | null)[][], after: number[], pinned }.
 */
function meterOf(span, step) {
  const { weeks } = calendarOf(span, [step]);
  const daily = !step.on;
  const inSpan = weeks
    .map((week) => week.days.map((d) => (d && d.day < span.days ? { day: d.day, lit: daily || d.step === 0 } : null)))
    .filter((week) => week.some(Boolean));
  const after = weeks.flatMap((week) => week.days).filter((d) => d && d.day >= span.days && d.step === 0);
  const pinned = !daily && inSpan.some((week) => week.some((d) => d?.lit));
  return { weeks: inSpan, after: after.map((d) => d.day), pinned };
}

/**
 * Steps as chapters that stack (award-level sites' cards that stack as they arrive, a game's
 * chapter select and its progress meter, the Sadhguru app's sessions in order, fashion's scale
 * contrast): each step is a sheet of paper on the sand, and on a phone the sheets are held one
 * by one under the header, each a little lower than the one before, so each new chapter slides
 * up over the last and the earlier ones' edges show above it like a deck. A sheet opens with
 * its index in small capitals (01 / 04) and its brush marker, then its time as a large figure
 * in the light serif (Day 1, Days 1 – 42, Sundays, 6 March), its title and its words. At its
 * foot, a meter of the span: one cell a day, in weeks, lit in clay where the step falls (its
 * marker standing over each of its days) or all the way across for a daily practice, and a
 * day after the span marked just past the strip's end. The cells fill in from the first as the
 * chapter comes up, like days passing. The last chapter is the culmination: a sheet of night
 * (`data-nav="dark"`, so the header turns smoky over it) whose marker, a gold flame by default,
 * is lit in a lamp's light and breathes. Then the call and the note. The cards keep one height
 * (useChapterStack), so each covers the last whole; one too tall for the screen is held by its
 * foot instead. On a laptop the head stays beside the deck while the chapters stack. Without
 * a span there are no meters, and the figure is the chapter's number. The meters are
 * decorative: each time is said in words above them. Same props as StepsPlain, plus `span`.
 */
export function StepsChapters({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const deck = useRef(null);
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  useChapterStack(deck);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="steps-chapters">
      <div className="steps-chapters__frame">
        <div className="steps-chapters__layout">
          <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} className="steps-chapters__head" />
          <ol ref={deck} className="steps-chapters__deck" style={{ '--from': from }}>
            {steps.map((s, i) => {
              const night = i === last && last > 0;
              const read = i < reached;
              const mark = s.mark ?? (night ? 'flame' : 'dot');
              // whenOf's parts: the day ("Day 1", "Sundays"), then its dates ("23 Jan")
              const [figure, dates] = span ? whenOf(s, span).split(' · ') : [index(i + 1)];
              const meter = span && meterOf(span, s);
              return (
                <li
                  key={i}
                  ref={(el) => (rows.current[i] = el)}
                  className={cx('steps-chapters__chapter', night && 'steps-chapters__chapter--night', read && 'is-reached')}
                  data-nav={night ? 'dark' : undefined}
                  style={{ '--i': i }}
                >
                  <div className="steps-chapters__top" aria-hidden="true">
                    {span && (
                      <p className="steps-chapters__index t-label">
                        {index(i + 1)}
                        <span className="steps-chapters__count"> / {index(steps.length)}</span>
                      </p>
                    )}
                    <span className={cx('steps-chapters__sigil', s.on && 'steps-chapters__sigil--own')}>
                      {night && (
                        <span className="steps-chapters__glow">
                          <Lamplight lit={read} />
                        </span>
                      )}
                      <Ornament name={mark} drawn={read} />
                    </span>
                  </div>
                  <p className="steps-chapters__when">
                    <span className="steps-chapters__figure t-display">{figure}</span>
                    {dates && <span className="steps-chapters__dates t-label">{dates}</span>}
                  </p>
                  <div className="steps-chapters__words">
                    <h3 className="steps-chapters__title t-statement-m">{s.title}</h3>
                    {s.text && <p className="steps-chapters__text t-body-s">{s.text}</p>}
                  </div>
                  {meter && (
                    <div
                      className={cx('steps-chapters__meter', meter.pinned && 'steps-chapters__meter--pinned')}
                      data-weeks={meter.weeks.length}
                      aria-hidden="true"
                    >
                      {meter.weeks.map((week, w) => (
                        <span key={w} className="steps-chapters__week">
                          {week.map((d, k) =>
                            d ? (
                              <span
                                key={k}
                                className={cx('steps-chapters__day', d.lit && 'steps-chapters__day--lit')}
                                style={{ '--d': d.day }}
                              >
                                {d.lit && meter.pinned && <Ornament className="steps-chapters__pin" name={mark} drawn={read} />}
                              </span>
                            ) : (
                              <span key={k} />
                            ),
                          )}
                          {w === meter.weeks.length - 1 && meter.after.length > 0 && (
                            <span className="steps-chapters__after">
                              {meter.after.map((day) => (
                                <span key={day} className="steps-chapters__beyond" style={{ '--d': day }}>
                                  <Ornament name={mark} drawn={read} />
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {cta && <SectionCta cta={cta} className="steps-chapters__cta" />}
          {note && <p className="steps-chapters__note t-body-s">{note}</p>}
        </div>
      </div>
    </Section>
  );
}
