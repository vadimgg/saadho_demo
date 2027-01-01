import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { HOURS } from './pictures.js';
import './ridge-hour.css';

/**
 * The mountains between two sections, at one hour: their sky is the ground of the section above, their foot the ground of the one under it.
 *
 * hour: 'evening'      paper above, night under it: the snow has the last light, and night comes up out of the valleys
 *       'first-light'  night above, sand under it: the highest snow has the first sun, and the mist in the valleys is the day
 * Decorative.
 */
export function RidgeHour({ hour }) {
  const { src, width, height } = HOURS[hour];
  return (
    <div className={`ridge-hour ridge-hour--${hour}`} aria-hidden="true">
      <img ref={litWhenLoaded} className="ridge-hour__range" src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />
    </div>
  );
}
