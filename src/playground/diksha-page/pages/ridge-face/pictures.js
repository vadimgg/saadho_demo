import { NIGHT_RANGE } from '../../given/parts/moon/pictures.js';
import { HOURS, MIST, MORNING } from '../ridge/pictures.js';
import dusk from './dusk.avif';
import firstLight from './first-light.avif';
import him from './him.avif';
import mist from './mist.avif';
import moon from './moon.avif';
import paper from './paper.webp';
import range from './range.avif';

const at = (file) => file.src ?? file;

/** The mountains at every hour. `nightLit` is `night` with a light behind it, point for point the same range: another range takes both their places (paint/face.py makes the one from the other). */
export const PAINTINGS = {
  night: NIGHT_RANGE,
  nightLit: { src: at(range), width: 2400, height: 1350 },
  mist: MIST,
  morning: MORNING,
  evening: HOURS.evening,
  firstLight: HOURS['first-light'],
};

const painting = (file) => ({ src: at(file), width: 1678, height: 937 });

/** Shiva and Shakti, one face: the hours of one light, in one frame (paint/face.py), and the moon of his hair by itself. */
export const FACE = {
  firstLight: painting(firstLight),
  dusk: painting(dusk),
  him: painting(him),
  mist: painting(mist),
  moon: { src: at(moon), width: 320, height: 320 },
};

/** The grain of one sheet of paper, to lie over all of them. */
export const PAPER = at(paper);
