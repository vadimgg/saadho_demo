import { z } from 'astro/zod';
import { KINDS } from './places.js';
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

/** A group of the page's words: each is there, and none is empty. */
const line = z.string({ error: 'is missing: the page shows these words' }).trim().min(1, 'is empty');
const words = (thing, names) => strictObject(thing, Object.fromEntries(names.split(' ').map((name) => [name, line])));

export const talksPage = strictObject('The talks page', {
  features,
  first: z.array(z.string(), { error: 'is a list of subjects, like [anger, love]: those offered first' }).min(1, 'is empty: these are the subjects offered first'),
  titleOn: line,
  descriptionOn: line,
  sentence: words('The sentence', 'talksOn everything talksYou saved hi en short medium long change takeOff'),
  subjects: words('The subjects', 'every everything saved language length any hi en short medium long show showOne close'),
  list: words('The list', 'count one none goOn everything more shown closeTo allOf inHindi seconds minutes hours'),
  more: words('The way through the list', 'newer toNewest newest shown goTo talks yearMonths years months monthNewer monthOlder from'),
  search: words(
    'The search',
    'label placeholder within open stop leave begin subjects talks saidNote everyTalk beyond nothing nothingIn tryOne elsewhere elsewhereOne meant orBegin failed',
  ),
  found: strictObject('Where a talk was found', {
    only: line,
    all: line,
    kinds: words('The kinds of place', KINDS.join(' ')),
    at: words('The places', KINDS.join(' ')),
    also: words('The other places', `begin ${KINDS.join(' ')} and once times`),
  }),
  card: words('The card', 'details film aboutTalk detailsOf backToFilm play open readQuestion readQuestions openWithQuestions asked closeFilm hi en'),
  talk: words("The talk's page", 'back asked save saved goOnFrom playFrom next question ask'),
  read: words('Reading what is said', 'title raw press readIn find findIn stopFinding next at none toNow'),
  heads: words('The heads', 'title allTalks back language length'),
  places: z
    .array(strictObject('A place', { name: line, hint: line, subjects: z.array(z.string()).min(1, 'is empty: these are the subjects that stand in the place') }))
    .min(2, 'has too few places'),
  lands: strictObject('The lands', { paintings: z.array(line).min(2, 'has too few: each place has a painting') }),
  daybreak: strictObject('The daybreak', { painting: line, night: line }),
  marks: strictObject('The marks', { signs: z.array(line).min(2, 'has too few: each place has a sign') }),
  hours: strictObject('The hours', { paintings: z.array(line).min(2, 'has too few: each place has its hour') }),
  poem: strictObject('The poem', {
    own: line,
    lines: z.array(z.record(line, z.string()), { error: 'is a list of lines, like { anger: anger, fear: fear-depression }' }).min(1, 'is empty'),
  }),
  line: strictObject('The line', {
    all: line,
    more: line,
    words: z.array(z.string(), { error: 'is a list of subjects, like [meditation, love]' }).min(1, 'is empty').max(8, 'has too many: eight is all that stands in one line'),
  }),
});
