import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';

// Anything the reader does that takes the page back from a jump in progress
const TAKE_OVER = ['wheel', 'touchstart', 'keydown', 'scrollend'];

/**
 * Going to a section from the navigator: the page scrolls (never the address: the app routes
 * on the hash, so a #section link would change the page) until the section's head rests just
 * below the bar, with --secnav-air above its title for the small label over it; smoothly, or
 * at once under reduced motion. Focus moves to the section's heading (made focusable for
 * script if it isn't), so the keyboard and screen readers carry on from there.
 *
 * While the page glides past the sections in between, the navigator already names the one
 * it is going to (hold), rather than flickering through each: it lets go once that section
 * is current, the scroll ends, or the reader takes over (a wheel, a touch, a key).
 *
 * rootRef: the navigator (its --secnav-air); barRef: its bar (the line the head lands
 * under); current: the section under the reading line (useCurrentSection).
 * Returns { hold: the index being gone to, or -1; jump(index, id) }.
 */
export function useSectionJump({ rootRef, barRef, current }) {
  const [hold, setHold] = useState(-1);

  useEffect(() => {
    if (hold >= 0 && current === hold) setHold(-1);
  }, [current, hold]);

  useEffect(() => {
    if (hold < 0) return;
    const release = () => setHold(-1);
    TAKE_OVER.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => TAKE_OVER.forEach((type) => window.removeEventListener(type, release));
  }, [hold]);

  const jump = useCallback(
    (index, id) => {
      const section = document.getElementById(id);
      if (!section || !barRef.current) return;
      const heading = document.getElementById(section.getAttribute('aria-labelledby')) ?? section;
      const line = barRef.current.getBoundingClientRect().bottom;
      const air = parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--secnav-air')) || 0;
      const y = window.scrollY;
      // The head under the bar, but never so little that the section's top stays below the
      // reading line (it would not be current where it lands)
      const top = Math.max(
        heading.getBoundingClientRect().top + y - line - air,
        section.getBoundingClientRect().top + y - line + 2,
      );
      setHold(index);
      window.scrollTo({ top, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
      if (heading.tabIndex < 0 && !heading.hasAttribute('tabindex')) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    },
    [rootRef, barRef],
  );

  return { hold, jump };
}
