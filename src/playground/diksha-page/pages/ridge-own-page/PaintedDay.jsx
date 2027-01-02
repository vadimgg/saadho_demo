import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './painted-day.css';

/** Between the night and the paper: a painting of the one thinning out over the other, as wide as the screen. picture: as PaintedImage takes it. Decorative. */
export const PaintedDay = ({ picture }) => (
  <div className="painted-day" aria-hidden="true">
    <PaintedImage picture={picture} ref={litWhenLoaded} className="painted-day__picture" loading="lazy" decoding="async" />
  </div>
);
