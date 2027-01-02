import { NIGHT_RANGE } from '../../given/parts/moon/pictures.js';
import { HOURS, MIST, MORNING } from '../ridge/pictures.js';
import crescent from './crescent.webp';
import him from './him.webp';
import moonlit from './moonlit.avif';
import stars from './stars.webp';

const at = (file) => file.src ?? file;

/** The mountains at their other hours, as `ridge` has them. */
export const PAINTINGS = { night: NIGHT_RANGE, mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'] };

/** The one shape: where it is dark, and what the moon paints on it (paint/figure.py), point for point the same frame. */
export const HIM = at(him);
export const MOONLIT = { src: at(moonlit), width: 3400, height: 920 };

/** The last of the moon and the stars of the end, where nothing is drawn. */
export const CRESCENT = at(crescent);
export const STARS = at(stars);
