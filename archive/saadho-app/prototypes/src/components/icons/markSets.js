import { createContext, useLayoutEffect } from 'react';

/*
  The page's marks: which drawing Ornament draws for a marker a design names (the flame, the
  bead), by the name of a set. `brush`, the default, is the brush's own (ornaments.js); the
  others draw the client's paintings in gold leaf (assets.js GOLD_MARKS) in the brush marker's
  place, in its box, painted on stroke by stroke. A design never knows which set is on: it names
  the flame, and the page's set says how a flame is drawn.

  A page names its set in its content (`marks`, programContent.js), as it names its theme, and
  usePageMarks puts it on <html> as data-marks, so what lies outside the page (the bottom bar's
  cards) draws the page's marks too; the app shares it with every Ornament (MarkSetContext,
  App.jsx). A name with no set here draws the brush's.

  Prototype: every set but brush is under study (?marks=, src/study/study.js). The one picked
  stays here, the rest go to src/archive with the drawings only they use.
*/
export const MARK_SETS = {
  brush: {},
  // A tall flame of two brushed tongues, in the ornament's gold as the brush's flame is; the
  // rudraksha as a brushed ring, open at its top left, with a tassel hanging under it, in ink
  leaf: { flame: 'flame-two-tongues', bead: 'rudraksha-tassel' },
  // A flame of three nested tongues; the rudraksha drawn as its faces, four curved strokes
  'leaf-faces': { flame: 'flame-three-tongues', bead: 'rudraksha-faces' },
  // The flame in the leaf's own tones; the rudraksha in ink, the colour of where it is drawn (the
  // clay of the page's labels, as the tripundra over the poem), since the leaf's lightest tones
  // melt into the paper the beads mostly lie on. Mahashivratri's
  'leaf-gold': { flame: 'flame-two-tongues-gold', bead: 'rudraksha-tassel' },
  // Both in the leaf's own tones, wherever they are put
  'leaf-all-gold': { flame: 'flame-two-tongues-gold', bead: 'rudraksha-tassel-gold' },
  'leaf-faces-gold': { flame: 'flame-three-tongues-gold', bead: 'rudraksha-faces-gold' },
};

/** The set a page draws when its content names none: the brush's own markers. */
export const DEFAULT_MARK_SET = 'brush';

/** The page's mark set, for every Ornament (App.jsx shares the one on <html data-marks>). */
export const MarkSetContext = createContext(DEFAULT_MARK_SET);

/**
 * Puts a page's mark set on <html> as data-marks, so everything outside the page draws it too.
 * A layout effect, as usePageTheme's (lib/pageTheme.js), so a page's markers are its own from
 * its first paint; removed when the page goes, so the next page starts from the brush's.
 */
export function usePageMarks(name) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.marks = name;
    return () => delete root.dataset.marks;
  }, [name]);
}
