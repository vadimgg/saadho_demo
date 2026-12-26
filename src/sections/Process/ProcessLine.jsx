import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { useRowFits } from './useRowFits.js';
import { ProcessFigure } from './ProcessFigure.jsx';
import './process-line.css';

/**
 * Process on one line: the steps stand as quiet columns of type on the sand, joined by one fine
 * stroke of the brush, a dot put down at each step and the flame at the last, the arrival, in
 * the clay. The way and its marks are all there is to see besides the words: no numbers, no
 * boxes, so the page's paintings above and below keep their weight. Each step is its label in
 * the clay, its title in the serif and its words.
 *
 * Side by side while they fit (useRowFits: measured, so more steps or longer words stack), the
 * line running over the columns and each step centred under its mark, on the section's axis as
 * its head is; otherwise one under another, set from their marks, the line running down beside
 * them.
 *
 * As the reader comes to the steps (useArrivals), the stroke is drawn from one mark to the next
 * and each mark put down as it reaches it, steps reached together one after another; once, on
 * the way down: a step passed unseen, or reached in a leap, is simply there (data-arrived). The
 * words are always there to be read.
 *
 * stacked: how it stands when it doesn't fit a row, 'line' (the default: the line running down
 *          beside the steps) or 'centred' (one centred axis, a step set off from the last by the
 *          brush's divider, the arrival's with its flame in the middle).
 * ground: lays the section's `backdrop` (the content's: a very pale painting, the misty Himalaya)
 *          behind the whole section from edge to edge, on the paper it is painted on, the steps
 *          over its sky and peaks (line-misty). Without a backdrop there is none.
 * Figure: what sets a step's figure (the study pages try others: studies/process/prices.js).
 * Reduced motion: nothing travels; the strokes fade in where they would be drawn.
 */
export function ProcessLine({ id, eyebrow, title, titleEm, intro, steps, cta, note, backdrop, ground = false, stacked = 'line', Figure = ProcessFigure }) {
  const list = useRef(null);
  const items = useRef([]);
  const row = useRowFits(list);
  const walk = useArrivals(items);
  const last = steps.length - 1;
  const centred = stacked === 'centred';
  const painted = ground && Boolean(backdrop);
  const still = (i) => (walk.still[i] ? 'still' : undefined);
  return (
    <Section
      id={id}
      surface="sand"
      column={false}
      foot={painted ? backdrop : undefined}
      className={cx('process-line', centred && 'process-line--centred', painted && 'process-line--ground')}
    >
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" className="process-line__head" />
      <ol
        ref={list}
        className="process-line__steps"
        // The browser's to say, before React and after (rowFits.js, useRowFits)
        data-layout="column"
        suppressHydrationWarning
        style={{ '--from': walk.from }}
      >
        {steps.map((s, i) => {
          const arrival = i === last;
          return (
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className={cx('process-line__step', !s.label && 'process-line__step--bare')}
              style={{ '--i': i }}
            >
              <span className="process-line__mark" data-arrived={still(i)} aria-hidden="true">
                <Ornament
                  className={cx('process-line__marker', arrival && 'process-line__marker--arrival')}
                  name={arrival ? 'flame' : 'dot'}
                  drawn={i < walk.reached}
                />
              </span>
              {/* Stacked and centred, the brush's divider stands in the marks' place between steps */}
              {centred && i > 0 && (
                <StrokesAround className="process-line__divider" drawn={i < walk.reached} aria-hidden="true">
                  <Ornament className={cx('process-line__dab', arrival && 'process-line__dab--arrival')} name={arrival ? 'flame' : 'dot'} drawn={i < walk.reached} />
                </StrokesAround>
              )}
              {/* The stroke on to the next step's mark, drawn as that step is reached */}
              {!arrival && (
                <span className="process-line__leg" data-arrived={still(i + 1)} aria-hidden="true">
                  <Ornament className="process-line__stroke" name="rule-l" stretch={row || 'down'} drawn={i + 1 < walk.reached} />
                </span>
              )}
              {s.label && <p className="process-line__label t-label">{s.label}</p>}
              <h3 className="process-line__title t-heading">{s.title}</h3>
              {(s.text || s.figure) && (
                <div className="process-line__text">
                  {s.text && <p className="t-body">{s.text}</p>}
                  {s.figure && <Figure figure={s.figure} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <SectionCta cta={cta} note={note} />
    </Section>
  );
}

export default island(ProcessLine);
