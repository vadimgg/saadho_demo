import eveningLarge from './evening-2880.avif?url';
import eveningPhone from './evening-2000.avif?url';
import evening from './evening-1440.avif?url';
import firstLightLarge from './first-light-2880.avif?url';
import firstLightPhone from './first-light-2000.avif?url';
import firstLight from './first-light-1440.avif?url';
import mistLarge from './mist-2880.avif?url';
import mist from './mist-1440.avif?url';
import morningLarge from './morning-2880.avif?url';
import morning from './morning-1440.avif?url';
import nightLarge from './night-2880.avif?url';
import nightPhone from './night-2000.avif?url';
import night from './night-1440.avif?url';
import pillarLarge from './pillar-2880.avif?url';
import pillar from './pillar-1440.avif?url';
import { PILLAR } from '../../given/pictures.js';

/* Painted by paint/hours.py, saved by paint/save.mjs; each 2880 wide, and half of it. On a phone the range is 1000 wide and goes past the screen: there it has one size of its own */
const painted = (small, large, { height = 1620, phone } = {}) => ({
  src: small,
  srcSet: `${small} 1440w, ${large} 2880w`,
  width: 2880,
  height,
  narrow: phone && { src: phone, width: 2000, height: 1125 },
});

/** The paintings of this page (what each is: RidgePage.jsx). `peak`: how far down it the highest point of the range is. */
export const PAINTINGS = {
  night: { ...painted(night, nightLarge, { phone: nightPhone }), peak: 0.446 },
  mist: painted(mist, mistLarge, { height: 864 }),
  morning: painted(morning, morningLarge),
  evening: painted(evening, eveningLarge, { phone: eveningPhone }),
  firstLight: painted(firstLight, firstLightLarge, { phone: firstLightPhone }),
  // Where its light stands on the page is as it was: the painting is drawn over the one it is made after, point by point
  pillar: { ...PILLAR, ...painted(pillar, pillarLarge) },
};
