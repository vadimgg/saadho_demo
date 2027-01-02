import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './painted-hour.css';

/** How wide it is drawn: a screen's width, or what its least height asks for (painted-hour.css) */
const SIZES = '(max-width: 920px) 920px, 100vw';

/**
 * The mountains between two sections, from near by: the picture's sky is the ground of the section above, its foot the ground of the one under it.
 *
 * hour: 'evening' (paper above, night under it) or 'dawn' (night above, sand under it);  picture: as PaintedImage takes it
 * Decorative.
 */
export function PaintedHour({ hour, picture }) {
  return (
    <div className={`painted-hour painted-hour--${hour}`} aria-hidden="true">
      <PaintedImage picture={picture} sizes={SIZES} ref={litWhenLoaded} className="painted-hour__picture" loading="lazy" decoding="async" />
    </div>
  );
}
