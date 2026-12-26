/* Archive: mantra designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { MantraMandalaGold } from './MantraMandalaGold.jsx';
import { MantraPlain } from './MantraPlain.jsx';
import { MantraRow } from './MantraRow.jsx';
import { MantraLadder } from './MantraLadder.jsx';
import { MantraStupa } from './MantraStupa.jsx';
import { MantraIndex } from './MantraIndex.jsx';
import { MantraSwatches } from './MantraSwatches.jsx';
import { MantraChant } from './MantraChant.jsx';
import { MantraPainted } from './MantraPainted.jsx';

export const DESIGNS = {
  'mandala-gold': MantraMandalaGold,
  plain: MantraPlain,
  row: MantraRow,
  ladder: MantraLadder,
  stupa: MantraStupa,
  index: MantraIndex,
  swatches: MantraSwatches,
  chant: MantraChant,
  painted: MantraPainted,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  'mandala-gold': 'The mantra as a mandala of the elements on a band of pale gold, with Om above.',
  plain: 'The name glossed word by word, five syllables each over its element, then Om and the practice.',
  row: 'The five syllables in one ruled row, then Om lit large on a pale gold band.',
  ladder: 'A ruled ladder read downward from Om, each syllable large beside its sound, a bead on the axis.',
  stupa: "A column of tiers, each syllable inside its element's form: square, crescent, triangle, circle, egg.",
  index: "A catalogue ledger: syllable large, its sound and element, and the element's form on each ruled line.",
  swatches: 'Five colour chips, one a syllable, each tinted for its element, with a paper label under it.',
  chant: 'A scroll of stages, one syllable to a screen, the field turning from morning gold into night.',
  painted: "Each element in the client's watercolour, small down a gold thread, its syllable written on it.",
};
