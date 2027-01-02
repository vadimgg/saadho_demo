import tallAshLarge from './tall-ash-1920.avif?url';
import tallAsh from './tall-ash-1200.avif?url';
import tallDarkLarge from './tall-dark-1920.avif?url';
import tallDark from './tall-dark-1200.avif?url';
import tallMoonLarge from './tall-moon-1920.avif?url';
import tallMoon from './tall-moon-1200.avif?url';
import tallWhen from './tall-when.webp?url';
import wideAshLarge from './wide-ash-2880.avif?url';
import wideAsh from './wide-ash-1440.avif?url';
import wideDarkLarge from './wide-dark-2880.avif?url';
import wideDark from './wide-dark-1440.avif?url';
import wideMoonLarge from './wide-moon-2880.avif?url';
import wideMoon from './wide-moon-1440.avif?url';
import wideWhen from './wide-when.webp?url';

/* Painted by paint/night.py, saved by paint/save.mjs. `tall` is a sheet of its own, for where the words stand under the picture */
const wide = (small, large) => ({ srcSet: `${small} 1440w, ${large} 2880w`, src: small, width: 2880, height: 2080 });
const tall = (small, large) => ({ srcSet: `${small} 1200w, ${large} 1920w`, width: 1920, height: 2064 });

/** One sheet at three moments, and `when`: how soon each point of it is painted over, by the night (its upper half) and by the ash (its lower half). */
export const SHEET = {
  moon: { wide: wide(wideMoon, wideMoonLarge), tall: tall(tallMoon, tallMoonLarge) },
  dark: { wide: wide(wideDark, wideDarkLarge), tall: tall(tallDark, tallDarkLarge) },
  ash: { wide: wide(wideAsh, wideAshLarge), tall: tall(tallAsh, tallAshLarge) },
  when: { wide: { src: wideWhen, srcSet: wideWhen, width: 1440, height: 2080 }, tall: { srcSet: tallWhen, width: 1200, height: 2580 } },
};
