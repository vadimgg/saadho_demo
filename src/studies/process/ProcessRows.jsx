import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import './process-rows.css';

/**
 * Process as quiet rows: the ledger with its numbers taken away, so only the words are left on
 * the sand. Each step is its label, small in the clay ('Step 1'), its title in the serif and its
 * words; a single stroke of the brush lies between one step and the next, and none above the
 * first or under the last, so the rows read as one list rather than a ruled table. The last
 * step, the outcome, carries the flame before its label: the arrival. Name and words side by
 * side with room, the words under the name on a phone.
 *
 * As the reader comes down (useArrivals), each stroke is ruled as the step under it is reached
 * and the flame put down as the outcome is, steps reached together one after another; once, on
 * the way down: a step passed unseen, or reached in a leap, is simply there (data-arrived). The
 * words are always there to be read. Same props as the kind's content
 * (src/sections/Process/process.js, `read`); a step's `icon` stands over its label, in the place the
 * flame keeps.
 * Reduced motion: nothing travels; the strokes fade in where they would be ruled. `Figure` is what
 * sets a step's figure (prices.js).
 */
export function ProcessRows({ id, eyebrow, title, titleEm, intro, steps, cta, note, Figure = ProcessFigure }) {
  const items = useRef([]);
  const walk = useArrivals(items);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="process-rows">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" className="process-rows__head" />
      <div className="process-rows__frame">
        <ol className="process-rows__steps" style={{ '--from': walk.from }}>
          {steps.map((s, i) => {
            const reached = i < walk.reached;
            const outcome = i === last;
            // The flame leads the outcome's first line: its label, or its title without one
            const flame = outcome && !s.icon && (
              <Ornament className="process-rows__flame" name="flame" drawn={reached} />
            );
            return (
              <li
                key={i}
                ref={(el) => (items.current[i] = el)}
                className={cx('process-rows__step', s.icon && 'process-rows__step--icon')}
                style={{ '--i': i }}
                data-arrived={walk.still[i] ? 'still' : undefined}
              >
                {i > 0 && <Ornament className="process-rows__rule" name="rule-l" stretch drawn={reached} />}
                <div className="process-rows__name">
                  {s.icon && <img className="process-rows__icon" src={s.icon} alt="" decoding="async" aria-hidden="true" />}
                  {s.label && (
                    <p className="process-rows__label t-label">
                      {flame}
                      {s.label}
                    </p>
                  )}
                  <h3 className="process-rows__title t-heading">
                    {!s.label && flame}
                    {s.title}
                  </h3>
                </div>
                {(s.text || s.figure) && (
                  <div className="process-rows__text">
                    {s.text && <p className="t-body">{s.text}</p>}
                    {s.figure && <Figure figure={s.figure} />}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-rows__note t-body-s">{note}</p>}
    </Section>
  );
}
