import { pictureOf } from '../../given/pictures.js';
import bliss from './gurudev-bliss.webp';
import evening from './evening.webp';
import firstLight from './first-light.webp';
import mist from './mist.webp';

const at = (file) => file.src ?? file;

/**
 * Gurudev in the hour of the black-and-white portrait, in colour. A placeholder of 900 × 675 px: the original, at least 2400 wide, takes its place by this one line.
 * `face`: the middle of his face across the picture, as a share of it. Where he stands on the screen follows from it (ridge-hero.css).
 */
export const BLISS = { src: at(bliss), width: 900, height: 675, face: 0.4, alt: 'Gurudev Sri Anish with his eyes closed and his face lifted, one arm raised' };

/** The mountains of the Path by morning, the site's own painting. At its other hours they are drawn from it (paint/hours.mjs), point by point: the same size, the same peaks. */
export const MORNING = pictureOf('misty-mountains');
export const HOURS = {
  evening: { src: at(evening), width: 1600, height: 900 },
  'first-light': { src: at(firstLight), width: 1600, height: 900 },
};
export const MIST = { src: at(mist), width: 1600, height: 440 };
