import ash1 from './ash-1-760.avif?url';
import ash2 from './ash-2-760.avif?url';
import ash3 from './ash-3-760.avif?url';
import day from './day-1440.avif?url';
import dayLarge from './day-2880.avif?url';
import dayPhone from './day-phone-1200.avif?url';
import dayPhoneLarge from './day-phone-1920.avif?url';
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

/** The range by morning. */
export const MORNING = { src: morning, srcSet: `${morning} 1440w, ${morningLarge} 2880w`, width: 2880, height: 1620 };

/** A stroke of ash for each step, 380 × 40. */
export const ASH = [ash1, ash2, ash3];
