import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './ridge-mist.css';

/** Morning mist between the night of the moon and the day: no mountains in it, only light that thickens (paint/mist.mjs). `picture`: `{ src, width, height, srcSet?, narrow? }`. Decorative. */
export const RidgeMist = ({ picture }) => (
  <div className="ridge-mist" aria-hidden="true">
    <PaintedImage picture={picture} ref={litWhenLoaded} className="ridge-mist__picture" loading="lazy" decoding="async" />
  </div>
);
