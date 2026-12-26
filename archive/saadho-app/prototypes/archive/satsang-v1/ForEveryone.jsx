import { useCallback, useRef } from 'react';
import { Photo } from '../../components/Photo.jsx';
import { cx } from '../../lib/cx.js';
import { useFocusCount } from '../../lib/hooks.js';
import { everyone } from './content.js';
import './everyone.css';

/**
 * "Satsang is for…": one screen, held while the page scrolls on. The sentence is finished in
 * turn by each person it is for, each with a photo of their own crossing in beneath it, and
 * at last by "everyone", with no preparation needed, over the seekers in their field. The
 * view widens a little as they pass; ticks keep the place. Each step has a mark down the
 * track; the latest to cross the middle of the held screen chooses the step.
 */
export function ForEveryone() {
  const { people } = everyone;
  const photos = [...people.map((p) => p.photo), everyone.photo];
  const marksRef = useRef([]);
  const stageRef = useRef(null);

  const line = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return window.innerHeight / 2;
    return (parseFloat(getComputedStyle(stage).top) || 0) + stage.offsetHeight / 2;
  }, []);
  const current = Math.max(useFocusCount(marksRef, line) - 1, 0);
  const last = current === people.length;
  // The photo held: this step's, or the last one before it that has a photo
  const shown = photos.reduce((at, p, i) => (p && i <= current ? i : at), -1);

  return (
    <section className="all" aria-labelledby="all-title" style={{ '--steps': photos.length }}>
      <div className="all__track">
        <div className="all__stage" ref={stageRef}>
          <div className="all__scene">
            <div className="all__view">
              {photos.map((p, i) => p && <Photo key={i} photo={p} className={cx('all__photo', i === shown && 'is-active')} />)}
            </div>
          </div>

          <div className="all__copy">
            <h2 id="all-title" className="title">
              {everyone.lead}
              <span className="visually-hidden"> {everyone.every}:</span>
            </h2>
            <ul className="all__slot">
              {people.map((p, i) => (
                <li
                  key={p.text}
                  className={cx('all__item t-statement t-statement--l', i === current && 'is-active', i < current && 'is-past')}
                >
                  {p.text}
                </li>
              ))}
              <li className={cx('all__item all__item--every', last && 'is-active')}>
                <span className="title" aria-hidden="true">
                  {everyone.every}
                </span>
                <p className="t-body all__lede">{everyone.text}</p>
              </li>
            </ul>
            <ol className={cx('all__ticks', last && 'is-done')} aria-hidden="true">
              {people.map((p, i) => (
                <li key={p.text} className={cx(i === current && 'is-active', i < current && 'is-past')} />
              ))}
            </ol>
          </div>
        </div>

        {photos.map((_, k) => (
          <i key={k} ref={(el) => (marksRef.current[k] = el)} className="all__mark" style={{ '--k': k }} aria-hidden="true" />
        ))}
      </div>
    </section>
  );
}
