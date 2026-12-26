import { useCallback, useEffect, useState } from 'react';
import { useFocusCount, useMediaQuery } from '../../../lib/hooks.js';
import { afterAnimations } from '../../../lib/motion.js';

// Whether the scroll strings the mala itself: the same test as flow-vigil.css's
const SCROLL_DRIVEN = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

// Where the scroll can't drive it, a moment is strung as soon as it comes into view: once its
// top is this far down the screen
const IN_VIEW = 0.95;
const NONE = { current: [] };

/**
 * How far the mala is strung as the reader comes down the night: how many moments, never
 * fewer than before, since a moment once strung stays.
 *
 * Where the scroll strings it (flow-vigil.css), a moment is strung once its own motion there
 * has come to rest (afterAnimations: its thread, bead and words have reached their end), and
 * is then held at rest, so going back up never unstrings it. The CSS alone says where that is.
 * Elsewhere, a moment is strung as it comes into view and shown by transitions; moments strung
 * in the same frame (a tall screen, a jump) are told one after another, `waits[i]` being how
 * many come before moment i in its own batch (the CSS: var(--n) × var(--pace)). A batch never
 * waits for an earlier one, so nothing piles up.
 * Under reduced motion every moment is strung at once: shown and lit, nothing waits.
 *
 * itemsRef: a ref holding the moments' elements, in order.
 * count:    how many moments there are, so a change of content is watched afresh.
 * Returns { strung, waits, scrollDriven }.
 */
export function useStrung(itemsRef, count) {
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  const line = useCallback(() => window.innerHeight * IN_VIEW, []);
  const seen = useFocusCount(SCROLL_DRIVEN ? NONE : itemsRef, line);
  const [state, setState] = useState({ strung: 0, waits: [] });

  // Elsewhere: worked out while rendering, so a newly strung moment's wait is in place when
  // it is drawn
  if (seen > state.strung) {
    const waits = state.waits.slice();
    for (let i = state.strung; i < seen; i++) waits[i] = i - state.strung;
    setState({ strung: seen, waits });
  }

  // Driven by the scroll: each moment once its motion has come to rest
  useEffect(() => {
    if (!SCROLL_DRIVEN || still) return;
    let live = true;
    itemsRef.current.forEach((item, i) => {
      if (!item) return;
      afterAnimations(item).then(() => {
        if (live) setState((s) => (s.strung > i ? s : { strung: i + 1, waits: [] }));
      });
    });
    return () => {
      live = false;
    };
  }, [itemsRef, still, count]);

  return { strung: still ? Infinity : state.strung, waits: state.waits, scrollDriven: SCROLL_DRIVEN };
}
