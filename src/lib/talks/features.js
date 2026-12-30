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
export const line = z.string({ error: 'is missing: the page shows these words' }).trim().min(1, 'is empty');
export const words = (thing, names) => strictObject(thing, Object.fromEntries(names.split(' ').map((name) => [name, line])));

export const talksPage = strictObject('The talks page', {
  features,
  first: z.array(z.string(), { error: 'is a list of subjects, like [anger, love]: those offered first' }).min(1, 'is empty: these are the subjects offered first'),
  short: z.record(z.string(), line, { error: 'is a list of subjects and their short names, like fear-depression: Fear' }),
  titleOn: line,
  descriptionOn: line,
  sentence: words('The sentence', 'on hi en short medium long change takeOff'),
  subjects: words('The subjects', 'every everything all saved language length any hi en short medium long show showOne close'),
  list: words('The list', 'count one countOn oneOn none goOn goOnAt everything more shown closeTo allOf inHindi seconds minutes hours'),
  more: words('The way through the list', 'newer toNewest newest shown goTo items yearMonths years months monthNewer monthOlder from'),
  foot: words('The foot of the list', 'onTo coming inYear bySelf began allOf came'),
  search: words(
    'The search',
    'label placeholder placeholderShort within orChoose withinThese withinOne open stop leave begin subjects items all saidNote everywhere beyond nothing nothingIn tryOne elsewhere elsewhereOne meant orBegin failed',
  ),
  found: strictObject('Where a talk was found', {
    only: line,
    all: line,
    kinds: words('The kinds of place', KINDS.join(' ')),
    at: words('The places', KINDS.join(' ')),
    also: words('The other places', `begin ${KINDS.join(' ')} and once times`),
    moment: words('The moments it is said at', 'times twice once which next talks'),
    opened: words('What is found in a film, opened', 'one more next before'),
    card: strictObject('A talk that was found', {
      ...Object.fromEntries('asked saidAt described on saidTimes all'.split(' ').map((name) => [name, line])),
      parts: words('The parts of what was found', KINDS.join(' ')),
    }),
    groups: words('The groups of what is found', `${KINDS.join(' ')} every`),
  }),
  card: words('The card', 'details film aboutTalk detailsOf backToFilm play open openWithQuestions asked closeFilm pause seek captions fullScreen exitFullScreen mute unmute hi en'),
  talk: words("The talk's page", 'back asked askedMore askedOne askedWhole askedLess save saved goOnFrom playFrom next question askSub ask'),
  about: words('What a talk is about', 'hi en on and what'),
  next: words('What comes after a talk', 'goesOn later also alsoShorter asked fullTalk thisPart'),
  thread: words('The mala of what comes after a talk', 'own before after name'),
  read: words('Reading what is said', 'title raw press readIn find findIn stopFinding next at none toNow readOn readLess openAll closeAll times toPage toFilm before play pause again coming lost'),
  theater: words('The way into the theater', 'name goOn watch watchFrom'),
  sharing: words('Sharing', 'share whole line begin copy copied notCopied whatsapp facebook x telegram email more close'),
  heads: words('The heads', 'title all back language length topics tags filters languageName'),
  bar: words('The bar that stays', 'subjects menu'),
  places: z
    .array(strictObject('A place', { name: line, hint: line, subjects: z.array(z.string()).min(1, 'is empty: these are the subjects that stand in the place') }))
    .min(2, 'has too few places'),
  daybreak: strictObject('The daybreak', { painting: line, night: line }),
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
