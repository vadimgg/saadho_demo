import { z } from 'astro/zod';
import { strictObject } from './strictObject.js';

/* content/site/talks.yaml: what the talks' pages are made of, and the page's own words. */

const FEATURES = {
  said: 'Search what is said in the talks',
  read: 'Read what is said, along with the film',
  two: 'Read in the other language',
  share: 'Share a talk, with its picture',
  line: 'Share a line, or a moment',
  lang: 'Hindi or English',
  length: 'Length',
  resume: 'Go on where you stopped',
  save: 'Save for later',
  next: 'What to watch next',
  ask: 'Ask Gurudev',
};

/** Each feature is a switch: one that is off ships no script and no markup. */
export const features = strictObject(
  'The features',
  Object.fromEntries(Object.entries(FEATURES).map(([name, what]) => [name, z.boolean({ error: `is true or false: whether the page has "${what}"` })])),
);

export const talksPage = strictObject('The talks page', { features });
