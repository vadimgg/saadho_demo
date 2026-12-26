import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { useRowFits } from '#sections/Process/useRowFits.js';
import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import './process-sentence.css';

/**
 * Process as a sentence: the steps' titles read as one line of the serif, from the first to the
 * outcome, each led on to the next by the brush's arrow, and each step's words set small beneath
 * its title. The most compact of the kind's designs: no labels, numbers or rules, only the
 * titles, their words and the arrows between them; the outcome's title, where the sentence ends,
 * in the clay.
 *
 * On one line while the titles fit side by side (useRowFits: measured, so more steps or longer
 * titles stack), each column as wide as its title; otherwise one under another, centred, each
 * arrow turned to point down to the next.
 *
 * As the reader comes to the steps (useArrivals), each arrow is drawn on as the step it points
 * to is reached, steps reached together one after another; once, on the way down: a step passed
 * unseen, or reached in a leap, is simply there (data-arrived). The words are always there to be
 * read. Same props as the kind's content (src/sections/Process/process.js, `read`); it keeps no place
 * for a step's label or icon.
 * Reduced motion: nothing travels; the arrows fade in where they would be drawn. `Figure` is what
 * sets a step's figure (prices.js).
 */
export function ProcessSentence({ id, eyebrow, title, titleEm, intro, steps, cta, note, Figure = ProcessFigure }) {
  const list = useRef(null);
  const items = useRef([]);
  const row = useRowFits(list);
  const walk = useArrivals(items);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="process-sentence">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" className="process-sentence__head" />
      <ol ref={list} className="process-sentence__steps" data-layout={row ? 'row' : 'column'} style={{ '--from': walk.from }}>
        {steps.map((s, i) => (
          <li
            key={i}
            ref={(el) => (items.current[i] = el)}
            className={cx('process-sentence__step', i === last && 'process-sentence__step--outcome')}
            style={{ '--i': i }}
          >
            <h3 className="process-sentence__title t-statement-m">{s.title}</h3>
            {(s.text || s.figure) && (
              <div className="process-sentence__text">
                {s.text && <p className="t-body-s">{s.text}</p>}
                {s.figure && <Figure figure={s.figure} />}
              </div>
            )}
            {/* On to the next step, drawn as that step is reached */}
            {i < last && (
              <span
                className={cx('process-sentence__arrow', i + 1 < walk.reached && 'is-drawn')}
                data-arrived={walk.still[i + 1] ? 'still' : undefined}
                aria-hidden="true"
              >
                <ArrowIcon className="process-sentence__icon" />
              </span>
            )}
          </li>
        ))}
      </ol>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-sentence__note t-body-s">{note}</p>}
    </Section>
  );
}
