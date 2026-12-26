import { useCallback, useRef } from 'react';
import { Photo } from '../../components/Photo.jsx';
import { Quote } from '../../components/Quote.jsx';
import { Emblem } from '../../components/icons/Emblem.jsx';
import { cx } from '../../lib/cx.js';
import { useFocusCount } from '../../lib/hooks.js';
import { transmission as t } from './content.js';
import './transmission.css';

/**
 * "Satsang is an energy transmission". Night falls over the page as it comes: the shadow
 * climbs the screen from below through a warm dusk, the last words above leaving ahead of
 * it, and the hall is lit in the dark. Gurudev at the microphone, his words lighting one
 * sentence at a time as they are read. Then one scene, held while the three steps pass
 * beside it: the step being read holds it (its photo; the light deepens and reaches further
 * with each step), and each step's emblem is painted on where the thread reaches it.
 * Leaving, dawn rises from below the same way, and the next section comes up in the morning.
 * Set in the mountains, the land itself goes into this night (data-hbg-night, read by the
 * backdrop): it turns to its evening and darkens into silhouette just ahead of the dark.
 */
export function Transmission() {
  const stepsRef = useRef([]);
  const listRef = useRef(null);
  const stageRef = useRef(null);

  // The focus line: beside the steps, through the middle of the held scene; on phones, where
  // the scene sits above the steps, through the middle of the room left beneath it
  const line = useCallback(() => {
    const stage = stageRef.current;
    const list = listRef.current;
    if (!stage || !list) return window.innerHeight / 2;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const a = stage.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    const stacked = a.left < b.right && b.left < a.right;
    return stacked ? (top + stage.offsetHeight + window.innerHeight) / 2 : top + stage.offsetHeight / 2;
  }, []);
  const reached = useFocusCount(stepsRef, line);
  const current = Math.max(reached - 1, 0);
  // The photo held: the current step's, or the last one before it that has a photo
  const shown = t.steps.reduce((at, s, i) => (s.photo && i <= current ? i : at), -1);
  const depth = t.steps.length > 1 ? current / (t.steps.length - 1) : 1;

  return (
    <section className="tx" aria-labelledby="tx-title" data-hbg-night="">
      <div className="tx__night" aria-hidden="true">
        {/* The sky over the hall: day through dusk to night, and back through dawn */}
        <div className="tx__sky">
          <i className="tx__dusk" />
          <i className="tx__deep" />
          <i className="tx__dawn" />
          {/* Where the sky is dark enough for the header and the bottom bar to turn smoky:
              it travels with the sky, so they turn with the light itself */}
          <i className="tx__dark" data-nav="dark" />
        </div>
      </div>

      <div className="tx__open">
        <div className="container">
          <div className="tx__copy">
            <h2 id="tx-title" className="title reveal">
              {t.title}
            </h2>
            <Quote quote={t.quote} name={t.by} size="l" read className="tx__quote" />
          </div>
        </div>
        {t.photo && (
          <div className="tx__open-media">
            <Photo photo={t.photo} className="tx__open-img" />
          </div>
        )}
        <div className="tx__open-shade" aria-hidden="true" />
      </div>

      <div className="container tx__track">
        <ol className="tx__steps" ref={listRef}>
          {t.steps.map((s, i) => (
            <li
              key={s.n}
              ref={(el) => (stepsRef.current[i] = el)}
              className={cx('tx__step', i === current && reached > 0 && 'is-active', i < reached && 'is-lit', i + 1 < reached && 'is-passed')}
            >
              <i className="tx__line tx__line--in" aria-hidden="true" />
              <span className="tx__station">
                {s.emblem && <Emblem name={s.emblem} drawn={i < reached} ghost className="tx__emblem" />}
              </span>
              <i className="tx__line tx__line--out" aria-hidden="true" />
              <div className="tx__head">
                <span className="t-label tx__n">{s.n}</span>
                <h3 className="t-statement t-statement--l tx__step-title">{s.title}</h3>
              </div>
              <p className="t-body tx__step-text">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="tx__stage" ref={stageRef}>
          <div className="tx__scene">
            <div className="tx__frame" style={{ '--depth': depth }}>
              {t.steps.map(
                (s, i) =>
                  s.photo && (
                    <Photo key={s.n} photo={s.photo} className={cx('tx__photo', i === shown && 'is-active')} />
                  ),
              )}
              <span className="tx__lamp" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
