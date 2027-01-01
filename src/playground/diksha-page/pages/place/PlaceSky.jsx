import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useReadTo } from '#lib/hooks.js';
import evening from './paint/evening.webp';
import eveningLate from './paint/evening-late.webp';
import morning from './paint/morning.webp';
import './place-sky.css';

const SKIES = { evening, morning };

/**
 * A crossing of the page, a painted sky from edge to edge: `evening`, from the sand into the one night (the nearer the hills, the darker), and `morning`, out of it
 * again into the sand. As one comes to it, its light changes, once and slowly: the last of the day goes behind the hills (a second painting of the same hour, a little later); the night lifts from the morning.
 */
export function PlaceSky({ hour }) {
  const sky = useRef([]);
  const isReached = useReadTo(sky, hour === 'evening' ? 0.5 : 0.62);
  const { src, width, height } = SKIES[hour];
  return (
    <div ref={(el) => (sky.current[0] = el)} className={cx('place-sky', `place-sky--${hour}`, isReached && 'is-reached')} aria-hidden="true">
      <img className="place-sky__painting" src={src} width={width} height={height} alt="" decoding="async" />
      {hour === 'evening' ? <img className="place-sky__painting place-sky__change" src={eveningLate.src} alt="" decoding="async" /> : <div className="place-sky__change" />}
    </div>
  );
}
