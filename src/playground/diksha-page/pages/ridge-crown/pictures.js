import dayMoon from './day-moon.webp';
import earthshine from './earthshine.webp';
import light1600 from './light-1600.avif';
import light2880 from './light-2880.avif';
import night1600 from './night-1600.avif';
import night2880 from './night-2880.avif';
import thinMoon from './thin-moon.webp';

const at = (file) => file.src ?? file;
const range = (small, large) => ({ src: at(small), srcSet: `${at(small)} 1600w, ${at(large)} 2880w`, width: 1600, height: 900 });

/** The moon of the beginning on two later days of its month, from the same picture of its face (paint/moons.py). Transparent; the disc is 94% of the picture's width. */
export const DAY_MOON = { src: at(dayMoon), width: 320, height: 320 };
export const THIN_MOON = { src: at(thinMoon), width: 480, height: 480 };
/** What is dark of the thin one, in the light the earth gives it. It lies exactly under it. */
export const EARTHSHINE = { src: at(earthshine), width: 480, height: 480 };

/**
 * The mountains at the last dawn, before the sun and with the first of it: the same size, the same peaks, no sky over them (paint/dawn.py). In both, mist lies in three folds
 * of the highest mountain. The light one takes the place of ridge's own first light.
 */
export const DAWN = { night: range(night1600, night2880), light: range(light1600, light2880) };
