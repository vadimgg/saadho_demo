import { MIST } from '../ridge/pictures.js';
import eveningLarge from './evening-2880.avif?url';
import eveningPhone from './evening-2000.avif?url';
import evening from './evening-1440.avif?url';
import firstLightLarge from './first-light-2880.avif?url';
import firstLightPhone from './first-light-2000.avif?url';
import firstLight from './first-light-1440.avif?url';
import morningLarge from './morning-2880.avif?url';
import morning from './morning-1440.avif?url';
import nightLarge from './night-2880.avif?url';
import nightPhone from './night-2000.avif?url';
import night from './night-1440.avif?url';

/* Painted by paint/range.py, saved by paint/save.mjs; each 2880 wide, and half of it. On a phone the range is 1000 wide and goes past the screen: there it has one size of its own */
const painted = (small, large, phone) => ({
  src: small,
  srcSet: `${small} 1440w, ${large} 2880w`,
  width: 2880,
  height: 1620,
  narrow: phone && { src: phone, width: 2000, height: 1125 },
});

/** The paintings of this page (what each is: RidgePage.jsx). `peak`: how far down it the highest point of the range is. The mist has no mountains in it: it is the one of `ridge`. */
export const PAINTINGS = {
  night: { ...painted(night, nightLarge, nightPhone), peak: 0.446 },
  mist: MIST,
  morning: painted(morning, morningLarge),
  evening: painted(evening, eveningLarge, eveningPhone),
  firstLight: painted(firstLight, firstLightLarge, firstLightPhone),
};
