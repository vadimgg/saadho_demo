import { useCallback, useLayoutEffect, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';

// The most of the screen's height the card may take and still hold its place under the
// header while the questions scroll by: over them (a phone), so as to leave room enough to
// choose from; beside them (a laptop), so as to fit under the header and its bars whole
const HOLD_OVER = 0.45;
const HOLD_BESIDE = 0.75;

/**
 * Questions asked one at a time, their answers given on one card (FaqAsk): which question
 * is asked, which was asked just before it (its page is turning away), which have been asked
 * so far, and whether every answer is laid out at once instead.
 *
 * The first question starts asked, so the card is never empty. Asking a question whose card
 * has gone up off the screen (a long card that doesn't hold its place) brings the card back
 * under the header, gliding, or at once under reduced motion. The card is as tall as the
 * answer asked, and takes the next one's height as the page turns (--ask-h, which the card's
 * CSS glides to), so a short answer leaves no empty paper. Where it lands is the new height,
 * known before the answer changes.
 *
 * count:    how many questions there are
 * cardRef:  the card, its pages its children (the asked page is measured: the card's height,
 *           and whether it holds its place; its scroll-margin-top says where it lands when it
 *           is brought back)
 * chipsRef: the questions (measured: whether they lie beside the card or under it)
 * Returns { at, was, read: Set, all, hold, ask(i), toggleAll() }
 */
export function useAsk(count, cardRef, chipsRef) {
  const [state, setState] = useState(() => ({ at: 0, was: null, read: new Set([0]) }));
  const [all, setAll] = useState(false);
  const [hold, setHold] = useState(false);

  const ask = useCallback(
    (i) => {
      setState((s) => (s.at === i ? s : { at: i, was: s.at, read: new Set(s.read).add(i) }));
      const card = cardRef.current;
      if (!card) return;
      const under = parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
      const above = card.getBoundingClientRect().top - under;
      if (above < -1) window.scrollBy({ top: above, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    },
    [cardRef],
  );

  const toggleAll = useCallback(() => setAll((a) => !a), []);

  // Content may come with fewer questions than were asked among
  const at = Math.min(state.at, count - 1);

  // Measured before the paint, whenever the asked page changes and whenever it or the screen
  // changes size; the card is drawn anew when the answers come back from being laid out all
  // at once. The page's own height is the card's: its height is the height it will have, not
  // the one it is gliding through. Side by side is told apart across the page, which holding
  // its place never changes
  useLayoutEffect(() => {
    const card = cardRef.current;
    const page = card?.children[at];
    if (!page) return;
    const measure = () => {
      const h = page.offsetHeight;
      card.style.setProperty('--ask-h', `${h}px`);
      const chips = chipsRef.current;
      const beside = chips && chips.getBoundingClientRect().left >= card.getBoundingClientRect().right;
      setHold(h <= window.innerHeight * (beside ? HOLD_BESIDE : HOLD_OVER));
    };
    measure();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    ro?.observe(page);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [cardRef, chipsRef, all, at]);

  return { at, was: state.was, read: state.read, all, hold, ask, toggleAll };
}
