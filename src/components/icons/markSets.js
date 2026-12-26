import { createContext } from 'react';

/*
  The page's marks: which drawing Ornament draws for a marker a design names (the flame, the
  bead), by the name of a set. `brush`, the default, is the brush's own (ornaments.js); another
  draws the client's paintings in gold leaf (goldMarks.js) in the brush marker's place, in its
  box, painted on stroke by stroke. A design never knows which set is on: it names the flame,
  and the page's set says how a flame is drawn.

  A page names its set in its content (`marks`), as it names its theme. Every island of the page
  is given it (lib/island.jsx), the navigation's too, so the bottom bar's cards draw the page's
  marks. Other sets are studied in src/studies/marks.js.
*/
export const MARK_SETS = {
  brush: {},
  // The flame in the leaf's own tones; the rudraksha in ink, the colour of where it is drawn (the
  // clay of the page's labels, as the moon over the poem), since the leaf's lightest tones melt
  // into the paper the beads mostly lie on. Mahashivratri's
  'leaf-gold': { flame: 'flame-two-tongues-gold', bead: 'rudraksha-tassel' },
};

/** The set a page draws when its content names none: the brush's own markers. */
export const DEFAULT_MARK_SET = 'brush';

/** The page's mark set, for every Ornament. */
export const MarkSetContext = createContext(DEFAULT_MARK_SET);
