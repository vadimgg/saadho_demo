import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useArrivals, useMediaQuery } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import emberMark from '../../../components/program/marks/ember.svg';
import threadMark from '../../../components/program/marks/thread.svg';
import { useDriftSky } from './useDriftSky.js';
import './flow-drift.css';

/**
 * Flow as one changing sky: the night told in words over a single sky held behind them, the
 * screen's whole height, which takes on each moment's painting (its `backdrop`) as the moment
 * is read. The moments go by over it as words alone, far apart, on one thread of the brush down
 * the left with an ember laid across it at each (program/marks/, the concept's own copper thread and
 * gold ember, as in FlowScenes), and the culmination marked by the brush's flame.
 *
 * As a moment's words come up into the reading band (useDriftSky) the sky slowly lights with
 * its painting, large and dim, its subject placed by its focus clear of the words (to their
 * right where there is room, below them on a phone); once they are read and gone it sinks back
 * into the night, so between two moments the sky rests in plain night rather than turning like
 * slides. Going back up it changes quietly and quickly. A moment without a painting (the
 * culmination) leaves the sky in night. Its ember and words come as FlowScenes's do: reached
 * low on the screen once, on the way down (useArrivals); what was passed unseen is simply there.
 *
 * The section's `backdrop`, the night's end, is its foot, as FlowScenes's: the dawn rising edge
 * to edge over the sky behind the culmination, running on into the section below. Without one
 * the night ends on its own. Same props as the kind's typedef (pages/program/programContent.js);
 * a moment's `mark` replaces its ember and its `time` is its label.
 * Reduced motion: everything shown and lit, nothing travels; the sky still changes, as light.
 */
export function FlowDrift({ id, eyebrow, title, intro, moments, coda, backdrop }) {
  const items = useRef([]);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const walk = useArrivals(items);
  const sky = useDriftSky(items, moments.length);
  const reached = reducedMotion ? moments.length : walk.reached;
  const last = moments.length - 1;
  // How a moment's parts are shown: at once, when it was reached unseen
  const arrived = (i) => (walk.still[i] ? 'still' : undefined);
  return (
    <Section id={id} surface="night" column={false} className="flow-drift">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="flow-drift__track" aria-hidden="true">
        <div className="flow-drift__sky" data-pace={sky.pace} data-arrived={sky.pace === 'still' ? 'still' : undefined}>
          {moments.map(
            (m, i) =>
              m.backdrop && (
                // Fetched with the page, after what matters first: small, and never late, however
                // fast the reader comes to it
                <img
                  key={i}
                  className={cx('flow-drift__painting', i === sky.shown && 'is-shown')}
                  src={m.backdrop.src}
                  alt=""
                  fetchPriority="low"
                  decoding="async"
                  style={m.backdrop.focus && { '--focus-x': m.backdrop.focus.x, '--focus-y': m.backdrop.focus.y }}
                />
              ),
          )}
        </div>
      </div>
      <ol className="flow-drift__moments">
        {moments.map((m, i) => {
          const culmination = i === last;
          return (
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className={cx(
                'flow-drift__moment',
                culmination && 'flow-drift__moment--culmination',
                i < reached && 'is-reached',
              )}
              style={{ '--i': i, '--from': walk.from }}
            >
              {/* On down to the next moment, painted on as this one is reached */}
              {!culmination && (
                <span className="flow-drift__thread" aria-hidden="true" data-arrived={arrived(i)}>
                  <img className={cx('flow-drift__stroke', i < reached && 'is-drawn')} src={threadMark} alt="" />
                </span>
              )}
              <span className="flow-drift__mark" aria-hidden="true" data-arrived={arrived(i)}>
                {m.mark || culmination ? (
                  <Ornament className="flow-drift__ember" name={m.mark ?? 'flame'} drawn={i < reached} />
                ) : (
                  <img className={cx('flow-drift__ember flow-drift__ember--painted', i < reached && 'is-drawn')} src={emberMark} alt="" />
                )}
              </span>
              {m.time && (
                <p className="flow-drift__time t-label" data-arrived={arrived(i)}>
                  {m.time}
                </p>
              )}
              <h3 className="flow-drift__name t-heading" data-arrived={arrived(i)}>
                {m.name}
              </h3>
              {m.text && (
                <p className="flow-drift__text t-body" data-arrived={arrived(i)}>
                  {m.text}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {coda && <p className="flow-drift__coda t-lede">{coda}</p>}
      {backdrop && (
        <div className="flow-drift__dawn" aria-hidden="true">
          <img
            className="flow-drift__daybreak"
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
