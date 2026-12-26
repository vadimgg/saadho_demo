import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useArrival } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import emberMark from '../../../components/program/marks/ember.svg';
import threadMark from '../../../components/program/marks/thread.svg';
import { useHeldMoment } from './useHeldMoment.js';
import './flow-held.css';

/**
 * Flow as a held scene: once its head has gone by, the section holds still, a stage the
 * screen's height, and the reader's scroll brings the night's moments into it one after
 * another, each given the same stretch of scroll (useHeldMoment). A moment comes with its
 * painting (its `backdrop`) large on the stage, dissolving into the night at its edges, and
 * its name and words in the painting's empty dark: over its left where the stage is wide,
 * above its subject on a phone. The one before gives way to it in a soft change of light;
 * going back up, the moments switch quickly and quietly, and a moment come to in a leap is
 * simply there. The concept's thread (program/marks/) keeps the reader's place, down the stage's left
 * (along its foot on a phone), an ember on it for each moment (a content's own marker for one
 * that has it, the brush's flame for the culmination), lit up to the moment on show. The first
 * moment's painting is lit as the stage comes into view (useArrival), or is there at once if
 * the reader came to it unseen. When the last moment has been held a while the stage lets go,
 * and the section's `backdrop`, the night's end, comes up behind it as its foot, the dawn,
 * edge to edge, running on into the section below.
 *
 * The scenes are painted for it (ref/paintings/mahashivratri/night-flow-*): a small subject
 * low and to the right, the left third empty night, the edges the night it falls to
 * (--night-deep). A moment without a painting is its words on the night. Screen readers read
 * every moment straight through, in order. Same props as the kind's typedef
 * (pages/program/programContent.js); a moment's `mark` replaces its ember and its `time` is
 * its label.
 * Reduced motion: nothing travels; the light still changes.
 */
export function FlowHeld({ id, eyebrow, title, intro, moments, coda, backdrop }) {
  const stage = useRef(null);
  const steps = useRef([]);
  const lit = useArrival(stage, 0.35);
  const { current, going } = useHeldMoment(steps, moments.length);
  const last = moments.length - 1;
  // Shown as it is: a moment come to in a leap, or the first come to unseen (until the reader
  // moves on from it)
  const still = going === 'leap' || (going === null && lit.still);
  return (
    <Section id={id} surface="night" column={false} className="flow-held">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="flow-held__track">
        <div
          ref={stage}
          className={cx('flow-held__stage', lit.arrived && 'is-lit')}
          data-going={going === 'back' ? 'back' : undefined}
          data-arrived={still ? 'still' : undefined}
        >
          <ol className="flow-held__moments">
            {moments.map((m, i) => (
              <li
                key={i}
                className={cx('flow-held__moment', i === current && 'is-current', i < current && 'is-past')}
                aria-current={i === current ? 'step' : undefined}
              >
                <div className="flow-held__words">
                  {m.time && <p className="flow-held__time t-label">{m.time}</p>}
                  <h3 className="flow-held__name t-heading">{m.name}</h3>
                  {m.text && <p className="flow-held__text t-body">{m.text}</p>}
                </div>
                <div className="flow-held__room">
                  {m.backdrop && (
                    <img
                      className="flow-held__scene"
                      src={m.backdrop.src}
                      alt=""
                      aria-hidden="true"
                      // Fetched with the page, after what matters first: never late, however
                      // fast the reader comes to it
                      fetchPriority="low"
                      decoding="async"
                      style={m.backdrop.focus && { '--focus-x': m.backdrop.focus.x, '--focus-y': m.backdrop.focus.y }}
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>
          {moments.length > 1 && (
            <span className="flow-held__thread" aria-hidden="true">
              {moments.map((m, i) => (
                <span key={i} className="flow-held__place">
                  <span className="flow-held__mark">
                    {m.mark || i === last ? (
                      <Ornament
                        className={cx(
                          'flow-held__ember flow-held__ember--marker',
                          !m.mark && 'flow-held__ember--flame',
                          lit.arrived && i <= current && 'is-lit',
                        )}
                        name={m.mark ?? 'flame'}
                      />
                    ) : (
                      <img
                        className={cx('flow-held__ember flow-held__ember--painted', lit.arrived && i <= current && 'is-lit')}
                        src={emberMark}
                        alt=""
                      />
                    )}
                  </span>
                  {/* On to the next moment's mark, lit once that moment is reached */}
                  {i < last && (
                    <span className={cx('flow-held__run', lit.arrived && i < current && 'is-lit')}>
                      <img className="flow-held__stroke" src={threadMark} alt="" />
                    </span>
                  )}
                </span>
              ))}
            </span>
          )}
        </div>
        <div className="flow-held__steps" aria-hidden="true">
          {moments.map((_, i) => (
            <span key={i} ref={(el) => (steps.current[i] = el)} className="flow-held__step" />
          ))}
        </div>
      </div>
      {coda && <p className="flow-held__coda t-lede">{coda}</p>}
      {backdrop && (
        <div className="flow-held__dawn" aria-hidden="true">
          <img
            className="flow-held__daybreak"
            src={backdrop.src}
            alt=""
            fetchPriority="low"
            decoding="async"
            style={backdrop.focus && { objectPosition: `${backdrop.focus.x} ${backdrop.focus.y}` }}
          />
        </div>
      )}
    </Section>
  );
}
