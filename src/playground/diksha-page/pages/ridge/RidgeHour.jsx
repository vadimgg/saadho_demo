import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './ridge-hour.css';

/**
 * The mountains between two sections, at one hour: their sky is the ground of the section above, their foot the ground of the one under it.
 *
 * hour: 'evening'      paper above, night under it: the snow has the last light, and night comes up out of the valleys
 *       'first-light'  night above, sand under it: the highest snow has the first sun, and the mist in the valleys is the day
 * picture: the painting, `{ src, width, height, srcSet?, narrow? }`; it keeps the shape and the peak the CSS counts with (ridge-hour.css)
 * Decorative.
 */
export function RidgeHour({ hour, picture }) {
  return (
    <div className={`ridge-hour ridge-hour--${hour}`} aria-hidden="true">
      <PaintedImage picture={picture} ref={litWhenLoaded} className="ridge-hour__range" loading="lazy" decoding="async" />
    </div>
  );
}
