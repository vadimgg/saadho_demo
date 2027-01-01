import { GAZE, PILLAR } from '../../given/pictures.js';
import { HOURS, MIST, MORNING } from '../ridge/pictures.js';
import beside from './light-beside.webp';
import over from './light-over.webp';

const at = (file) => file.src ?? file;

/** The paintings of the page, all of them: another set of the same mountains takes their place here (RidgePage.jsx says what each is). */
export const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'], pillar: PILLAR };

/** Gurudev in the garden, as taken, and the light it is seen through (paint/light.mjs, which is drawn for this photograph: another one wants its own). */
export const GARDEN = { ...GAZE, light: { beside: at(beside), over: at(over) } };
