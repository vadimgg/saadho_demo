import { useCallback, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useFocusCount } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './list-scene.css';

// The line the reader's progress is read at: the top of the screen, where the scene is held
const topOfScreen = () => 1;

/**
 * A list as a held scene: once its head has gone by, the section holds still on the sand and
 * the reader's scroll brings one experience after another into it. Each comes with its emblem
 * painted on large over a wash of gold, its name and its sentence, the one before giving way
 * to it; under them, a mala of brush beads, one an experience, lit up to the one on show. When
 * the last has been held a while, the scene lets go and the page goes on to the closing words.
 * Nothing is tapped and nothing is hidden behind a choice: the scroll is the only control, as
 * in Satsang's held panels, so it is read in order, one thing at a time, and never seen as a
 * long column. Each experience is a stretch of scroll (--scene-step), measured in the screen's
 * height, so every item is given the same breath however many there are. Screen readers read
 * the list straight through. Same props as ListPlain; an item's `name` heads it.
 */
export function ListScene({ id, eyebrow, title, intro, items, outro, cta }) {
  const steps = useRef([]);
  const line = useCallback(topOfScreen, []);
  const passed = useFocusCount(steps, line);
  const current = Math.min(items.length - 1, Math.max(0, passed - 1));

  return (
    <Section id={id} surface="sand" className="list-scene">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="list-scene__track">
        <div className="list-scene__stage">
          <ol className="list-scene__items">
            {items.map((item, i) => (
              <li
                key={i}
                className={cx('list-scene__item', i === current && 'is-current', i < current && 'is-past')}
                aria-current={i === current ? 'step' : undefined}
              >
                {item.emblem && (
                  <span className="list-scene__wash">
                    <Emblem className="list-scene__emblem" name={item.emblem} drawn={i === current} />
                  </span>
                )}
                {item.name && <h3 className="list-scene__name t-heading">{item.name}</h3>}
                <p className="list-scene__text t-statement-m">{item.text}</p>
              </li>
            ))}
          </ol>
          {items.length > 1 && (
            <span className="list-scene__beads" aria-hidden="true">
              {items.map((_, i) => (
                <Ornament key={i} className={cx('list-scene__bead', i <= current && 'is-lit')} name="dot" />
              ))}
            </span>
          )}
        </div>
        <div className="list-scene__steps" aria-hidden="true">
          {items.map((_, i) => (
            <span key={i} ref={(el) => (steps.current[i] = el)} className="list-scene__step" />
          ))}
        </div>
      </div>
      {cta && <SectionCta cta={cta} />}
      {outro && <p className="list-scene__outro t-body"><Lines value={outro} /></p>}
    </Section>
  );
}
