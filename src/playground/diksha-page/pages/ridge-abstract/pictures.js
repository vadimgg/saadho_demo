import { HOURS, MIST, MORNING } from '../ridge/pictures.js';

/**
 * The paintings of this page, the only file the painter changes. For now, ridge's own. Each is `{ src, width, height }`, with `srcSet` if it has one, and `narrow`
 * (`{ src, width, height, srcSet? }`) for a phone; `night` also `peak`; `night` and `pillar` may be left out (the page's own). What each is: RidgePage.jsx.
 */
export const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'] };
