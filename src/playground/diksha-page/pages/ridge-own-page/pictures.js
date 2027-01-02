import ash1 from './ash-1-760.avif?url';
import ash2 from './ash-2-760.avif?url';
import ash3 from './ash-3-760.avif?url';
import dark from './dark-2400.avif?url';
import darkLarge from './dark-3840.avif?url';
import dawn from './dawn-1440.avif?url';
import dawnLarge from './dawn-2880.avif?url';
import day from './day-1440.avif?url';
import dayLarge from './day-2880.avif?url';
import dayPhone from './day-phone-1200.avif?url';
import dayPhoneLarge from './day-phone-1920.avif?url';
import evening from './evening-1440.avif?url';
import eveningLarge from './evening-2880.avif?url';
import light from './light-2400.avif?url';
import lightLarge from './light-3840.avif?url';
import morning from './morning-1440.avif?url';
import morningLarge from './morning-2880.avif?url';

/* Painted by paint/range.py and paint/marks.py, saved by paint/save.mjs */

/** The night thins out over the paper. A phone has a sheet of its own. */
export const DAY = {
  src: day,
  srcSet: `${day} 1440w, ${dayLarge} 2880w`,
  width: 2880,
  height: 840,
  narrow: { src: dayPhone, srcSet: `${dayPhone} 1200w, ${dayPhoneLarge} 1920w`, width: 1920, height: 768 },
};

const wide = (small, large, height) => ({ src: small, srcSet: `${small} 1440w, ${large} 2880w`, width: 2880, height });

/** The range by morning. */
export const MORNING = wide(morning, morningLarge, 1620);

/** Nearer to it: the long wall of snow in the last light. */
export const EVENING = wide(evening, eveningLarge, 1720);

const wider = (small, large) => ({ src: small, srcSet: `${small} 2400w, ${large} 3840w`, width: 3840, height: 1600 });

/** The near mountain's long shoulder by night, and the same with the light of the initiation behind it: one lies exactly on the other. Wider than a laptop's screen, so that the night goes to both sides of any. */
export const NIGHT = { dark: wider(dark, darkLarge), light: wider(light, lightLarge) };

/** The sharp peak at its other end, an hour before the sun, and the old moon. */
export const DAWN = wide(dawn, dawnLarge, 1800);

/** A stroke of ash for each step, 380 × 40. */
export const ASH = [ash1, ash2, ash3];
