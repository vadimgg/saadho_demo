import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { afterAnimations, afterTransitions, prefersReducedMotion } from '#lib/motion.js';

/** How long the right end's width glides when "Sign in" and your circle trade places. */
const GLIDE_MS = 700;

/** The right end's size (width and left margin); null where it isn't shown (phones). */
function sizeOf(el) {
  const box = el?.getBoundingClientRect();
  return box?.width ? { w: box.width, ml: parseFloat(getComputedStyle(el).marginLeft) || 0 } : null;
}

/**
 * Signing in or out at the header's right end, where "Sign in" and your circle trade
 * places (account-menu.css, signin-menu.css):
 *   afterFold(fn)  the open card folds away first, then fn changes the account, so the
 *                  card never vanishes mid-way; meanwhile what's about to go fades out
 *                  (leaving), so the two cross-fade
 *   arriving       what just arrived eases in (and the ring's greeting plays)
 *   itemRef        goes on the right-end item: the space it takes glides from the old
 *                  width to the new, so Donate and the links drift over rather than jump
 *                  (measured just before the account changes, and once after; nothing
 *                  is read on other renders)
 * Both wait for the motion itself (lib/motion.js), so they follow the CSS.
 *
 * signedIn: whether someone is signed in, or undefined until the browser can say: whoever is
 * then already there hasn't arrived, so nothing plays. closeCard: folds the open card away.
 */
export function useAccountSwap(signedIn, closeCard) {
  const itemRef = useRef(null);

  const swap = useRef(null);
  const glideFrom = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const afterFold = (fn) => {
    swap.current = fn;
    closeCard();
    setLeaving(true);
  };
  useEffect(() => {
    if (!leaving) return;
    // Once the card has folded and the label (or circle) has faded, change the account
    let live = true;
    afterTransitions(itemRef.current).then(() => {
      if (!live) return;
      const fn = swap.current;
      swap.current = null;
      glideFrom.current = sizeOf(itemRef.current);
      setLeaving(false);
      fn?.();
    });
    return () => {
      live = false;
    };
  }, [leaving]);

  const [wasSignedIn, setWasSignedIn] = useState(signedIn);
  const [arriving, setArriving] = useState(false);
  if (signedIn !== wasSignedIn) {
    setWasSignedIn(signedIn);
    setArriving(wasSignedIn !== undefined);
  }
  useEffect(() => {
    if (!arriving) return;
    // Until what arrived has eased in and the ring's greeting has played
    let live = true;
    afterAnimations(itemRef.current).then(() => live && setArriving(false));
    return () => {
      live = false;
    };
  }, [arriving]);

  // The account changed: glide from the size it had just before (afterFold measured it)
  useLayoutEffect(() => {
    const from = glideFrom.current;
    glideFrom.current = null;
    const el = itemRef.current;
    const size = sizeOf(el);
    if (!from || !size || prefersReducedMotion()) return;
    el.animate(
      [
        { width: `${from.w}px`, marginLeft: `${from.ml}px` },
        { width: `${size.w}px`, marginLeft: `${size.ml}px` },
      ],
      // The sheet's curve, read from the tokens so the two never drift apart
      { duration: GLIDE_MS, easing: getComputedStyle(el).getPropertyValue('--ease-unfold').trim() || 'ease' },
    );
  }, [signedIn]);

  return { leaving, arriving, afterFold, itemRef };
}
