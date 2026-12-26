/* Archive: list designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { GROUNDS } from '../../assets.js';
import { variant } from '../../../lib/variant.js';
import { ListCarousel } from '../../../components/program/list/ListCarousel.jsx';
import { ListFocus } from './ListFocus.jsx';
import { ListWords } from './ListWords.jsx';
import { ListPlain } from './ListPlain.jsx';
import { ListLitany } from './ListLitany.jsx';
import { ListDeck } from './ListDeck.jsx';
import { ListCards } from './ListCards.jsx';
import { ListScene } from './ListScene.jsx';
import { ListIndex } from './ListIndex.jsx';

/* The carousel with each experience's icon brushed in gold, on the teal it was painted on,
   which meets the page as `groundBlend` says (Section's): dissolving into the paper above and
   below it (page), fading into the night at its top and foot (surface), held in a pool round
   the icons (pool); or deepened to the client's mockup, `ground`, filling the section to its
   borders (fill) */
const goldOnTeal = (groundBlend, ground = GROUNDS.tealClouds) =>
  variant(ListCarousel, { figure: 'gold', ground, groundBlend });

export const DESIGNS = {
  'gold-ink': goldOnTeal('fill', GROUNDS.tealInk),
  gold: goldOnTeal('page'),
  'gold-night': goldOnTeal('surface'),
  'gold-pool': goldOnTeal('pool'),
  // Each experience's painted icon in its emblem's place
  painted: variant(ListCarousel, { figure: 'painting' }),
  carousel: variant(ListCarousel, { figure: 'emblem', glow: false }),
  focus: ListFocus,
  words: ListWords,
  plain: ListPlain,
  litany: ListLitany,
  deck: ListDeck,
  cards: ListCards,
  scene: ListScene,
  index: ListIndex,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  'gold-ink': 'The gold-icon carousel on a deepened teal that fills the section to its borders.',
  gold: 'The gold-icon carousel on teal that dissolves into the paper above and below it.',
  'gold-night': 'The gold-icon carousel on teal that fades into the night at its top and foot.',
  'gold-pool': 'The gold-icon carousel with the teal held in a pool round the icons, not meeting the page.',
  painted: "The night carousel with each experience's painted icon standing in the lamplight.",
  carousel: "The night carousel with brush emblems in a lamp's pool, swiped one to three at a time.",
  focus: "One experience at a time on the night, chosen by dots, its emblem large in a lamp's light.",
  words: 'On the night, each experience led by its Devanagari word in gold, written on, then its sentence.',
  plain: 'The items one under another on the sand, with no emblems or tags, then the closing words.',
  litany: 'The experiences recited as centred serif lines between hairlines, each closed by a verse number.',
  deck: "Sheets of paper laid side by side on the sand, the next one's edge showing, to leaf through.",
  cards: 'Small paper cards on the sand, the first a night card across the row, the rest two or three abreast.',
  scene: 'A held scene: scrolling brings one experience after another over a gold wash, a mala marking place.',
  index: "A saffron editorial index: large clay numerals, row emblems and the item's word behind the rows.",
};
