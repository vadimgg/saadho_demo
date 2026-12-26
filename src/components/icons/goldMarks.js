import moonOverWaves from '#assets/marks/moon-over-waves.svg?raw';
import flameTwoTongues from '#assets/marks/flame-two-tongues.svg?raw';
import rudrakshaTassel from '#assets/marks/rudraksha-tassel-ink.svg?raw';

/**
 * The client's marks brushed in gold leaf, traced as vectors from the paintings (by
 * archive/saadho-app/prototypes/scripts/trace-gold-marks.py). By name: with '-gold', the leaf in
 * its own tones; without, the paint as one shape in the colour of the words round it. Kept as
 * markup (?raw), since Ornament lays them inline, so the ink takes the page's colour and the
 * strokes are painted on one by one. Decorative.
 */
export const GOLD_MARKS = {
  // A full moon (or the bindu) over two brushed waves, the logo's waves, to set over a title; 102 × 55
  'moon-over-waves-gold': moonOverWaves,
  // In place of the brush's flame: a tall flame of two brushed tongues, the smaller inside the
  // curve of the larger; 10 × 14
  'flame-two-tongues-gold': flameTwoTongues,
  // In place of its bead: a brushed ring, open at its top left, the box's width, with a tassel of
  // three strokes hanging below the box as it hangs below a bead; 10 × 10
  'rudraksha-tassel': rudrakshaTassel,
};
