import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { MIST } from './pictures.js';
import './ridge-mist.css';

/** Morning mist between the night of the moon and the day: no mountains in it, only light that thickens (paint/mist.mjs). Decorative. */
export const RidgeMist = () => (
  <div className="ridge-mist" aria-hidden="true">
    <img ref={litWhenLoaded} className="ridge-mist__picture" src={MIST.src} width={MIST.width} height={MIST.height} alt="" loading="lazy" decoding="async" />
  </div>
);
