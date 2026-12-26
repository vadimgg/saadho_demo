import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { WatercolorEdge } from './WatercolorEdge.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { StepFigure } from './StepFigure.jsx';
import { figureOf } from './stepCalendar.js';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './steps-dusk.css';

/**
 * Steps as days that fall toward the Great Night, painted in watercolour: the steps before the
 * last stand on the paper, each led by when it happens set large (StepFigure), side by side
 * where there is room (a triptych, as a fashion house sets out a season's dates); then golden
 * ridges at dusk (the watercolour edge `dusk-ridges`, from edge to edge) darken into night, and
 * the last step is there, its flame (its marker) lit as the reader reaches it, its light
 * pooling round its figure, title and words; the section's call and note follow in that light
 * (`data-nav="dark"`, so the header turns smoky over them). Then the night lifts into a sky of
 * sunlit cloud (`sky-mist`) and back into the paper, which ends the section: dawn after the
 * night, at the foot of the page's next section.
 * Same props as StepsPlain, plus `span` for the figures.
 */
export function StepsDusk({ id, eyebrow, title, intro, span, steps, cta, note }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  const goal = steps[last];
  const lit = last < reached;
  return (
    <Section id={id} column={false} className="steps-dusk">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="steps-dusk__way">
        <ol className="steps-dusk__steps" style={{ '--from': from, '--n': last }}>
          {steps.slice(0, last).map((s, i) => (
            <li
              key={i}
              ref={(el) => (rows.current[i] = el)}
              className={cx('steps-dusk__day', i < reached && 'is-reached')}
              style={{ '--i': i }}
            >
              <StepFigure className="steps-dusk__figure" figure={figureOf(s, span)} align="center" />
              <h3 className="steps-dusk__title t-statement-m">{s.title}</h3>
              {s.text && <p className="steps-dusk__text t-body-s">{s.text}</p>}
            </li>
          ))}
          <li ref={(el) => (rows.current[last] = el)} className="steps-dusk__goal">
            <WatercolorEdge className="steps-dusk__edge" name="dusk-ridges" />
            <div className="steps-dusk__night" data-nav="dark">
              <span className="steps-dusk__lamp" aria-hidden="true">
                <span className="steps-dusk__glow">
                  <Lamplight lit={lit} blend="add" />
                </span>
                <Ornament className="steps-dusk__flame" name={goal.mark ?? 'flame'} drawn={lit} />
              </span>
              <StepFigure
                className="steps-dusk__figure steps-dusk__figure--goal"
                figure={figureOf(goal, span)}
                align="center"
              />
              <h3 className="steps-dusk__title steps-dusk__title--goal t-heading">{goal.title}</h3>
              {goal.text && <p className="steps-dusk__text steps-dusk__text--goal t-body">{goal.text}</p>}
            </div>
          </li>
        </ol>
      </div>
      {(cta || note) && (
        <div className="steps-dusk__call" data-nav="dark">
          {cta && <SectionCta className="steps-dusk__cta" cta={cta} />}
          {note && <p className="steps-dusk__note t-body-s">{note}</p>}
        </div>
      )}
      <WatercolorEdge className="steps-dusk__edge" name="sky-mist" />
    </Section>
  );
}
