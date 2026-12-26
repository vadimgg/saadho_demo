import flameThree from '#studies/assets/marks/flame-three-tongues-ink.svg?raw';
import flameThreeGold from '#studies/assets/marks/flame-three-tongues.svg?raw';
import flameTwo from '#studies/assets/marks/flame-two-tongues-ink.svg?raw';
import moonOverWaves from '#studies/assets/marks/moon-over-waves-ink.svg?raw';
import rudrakshaFaces from '#studies/assets/marks/rudraksha-faces-ink.svg?raw';
import rudrakshaFacesGold from '#studies/assets/marks/rudraksha-faces.svg?raw';
import rudrakshaTasselGold from '#studies/assets/marks/rudraksha-tassel.svg?raw';
import tripundraBindu from '#studies/assets/marks/tripundra-bindu-ink.svg?raw';
import tripundraBinduGold from '#studies/assets/marks/tripundra-bindu.svg?raw';
import { addDrawings } from '#components/icons/Ornament.jsx';
import { MARK_SETS } from '#components/icons/markSets.js';

/* Marks under study, added to the site's own (icons/goldMarks.js, icons/markSets.js) on the study
   pages only. One that is picked moves there, with its drawing. */
addDrawings({
  // The moon over the waves in ink; the tripundra as three long bands, the middle one broken by the bindu
  'moon-over-waves': moonOverWaves,
  'tripundra-bindu': tripundraBindu,
  'tripundra-bindu-gold': tripundraBinduGold,
  // A flame of two brushed tongues in ink; one of three nested tongues
  'flame-two-tongues': flameTwo,
  'flame-three-tongues': flameThree,
  'flame-three-tongues-gold': flameThreeGold,
  // The rudraksha's ring and tassel in its leaf; and drawn as its faces, four curved strokes
  'rudraksha-tassel-gold': rudrakshaTasselGold,
  'rudraksha-faces': rudrakshaFaces,
  'rudraksha-faces-gold': rudrakshaFacesGold,
});

/* The sets under study, in the order the switcher lists them. A set the pages use (icons/markSets.js)
   is written here as `null`, only for its place. */
const STUDIED = {
  // A tall flame of two brushed tongues, in the ornament's gold as the brush's flame is; the rudraksha
  // as a brushed ring with a tassel under it, in ink
  leaf: { flame: 'flame-two-tongues', bead: 'rudraksha-tassel' },
  // A flame of three nested tongues; the rudraksha drawn as its faces, four curved strokes
  'leaf-faces': { flame: 'flame-three-tongues', bead: 'rudraksha-faces' },
  'leaf-gold': null,
  // Both in the leaf's own tones, wherever they are put
  'leaf-all-gold': { flame: 'flame-two-tongues-gold', bead: 'rudraksha-tassel-gold' },
  'leaf-faces-gold': { flame: 'flame-three-tongues-gold', bead: 'rudraksha-faces-gold' },
};

Object.assign(MARK_SETS, Object.fromEntries(Object.entries(STUDIED).filter(([, set]) => set)));

export const MARK_SET_NAMES = [...Object.keys(MARK_SETS).filter((name) => !(name in STUDIED)), ...Object.keys(STUDIED)];
