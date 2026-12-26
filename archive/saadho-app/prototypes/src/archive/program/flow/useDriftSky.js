import { useEffect, useState } from 'react';

// The reading band, as shares of the screen's height from its top: a moment holds the sky while
// any of it is between these lines. Its painting comes as its words come up past the lower
// line, a little below the middle, where they begin to be read, and goes once they have left
// past the upper one, read; moments stand further apart than the band is tall, so between two
// of them it is empty and the sky rests in night
const BAND_TOP = 0.2;
const BAND_FOOT = 0.55;

const NIGHT = { shown: -1, pace: 'still' };

/**
 * Which moment's painting the night's sky shows (FlowDrift), and how it comes to show it.
 *
 * itemsRef: a ref holding the moments' elements, in order (their words alone, not the room
 *           between them, so the band can fall empty between two).
 * count:    how many there are, so the band watches them anew when it changes.
 * Returns { shown, pace }:
 *   shown  the index of the latest moment in the reading band, or -1 when none is (plain night)
 *   pace   how the sky changed to it: 'down' as the reader reads down (slowly: a lamp lit),
 *          'up' going back up (quietly and quickly, so nothing slow replays), 'still' as the
 *          page found it (at once, with no change seen: data-arrived="still")
 *
 * Nothing is measured while scrolling: an IntersectionObserver watches the band, and the way a
 * moment crossed its edge says which way the reader is going: one coming in at the foot or
 * leaving over the top is being read down to.
 */
export function useDriftSky(itemsRef, count) {
  const [sky, setSky] = useState(NIGHT);
  useEffect(() => {
    const index = new Map();
    itemsRef.current.forEach((el, i) => el && i < count && index.set(el, i));
    if (!index.size || !('IntersectionObserver' in window)) return;
    const inBand = new Set();
    let first = true;
    const io = new IntersectionObserver(
      (entries) => {
        let down = true;
        for (const e of entries) {
          const i = index.get(e.target);
          if (e.isIntersecting) inBand.add(i);
          else inBand.delete(i);
          // In with its top inside the band (from below), or out with it above (over the top)
          if (e.rootBounds) down = e.isIntersecting === e.boundingClientRect.top > e.rootBounds.top;
        }
        const shown = inBand.size ? Math.max(...inBand) : -1;
        const pace = first ? 'still' : down ? 'down' : 'up';
        first = false;
        setSky((was) => (was.shown === shown ? was : { shown, pace }));
      },
      { rootMargin: `${-BAND_TOP * 100}% 0px ${-(1 - BAND_FOOT) * 100}% 0px` },
    );
    index.forEach((_, el) => io.observe(el));
    return () => io.disconnect();
  }, [itemsRef, count]);
  return sky;
}
