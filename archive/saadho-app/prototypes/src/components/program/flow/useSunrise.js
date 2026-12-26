import { useEffect, useState } from 'react';
import { useArrival, useMediaQuery } from '../../../lib/hooks.js';

// Whether the scroll can raise the sun itself: the same test as flow-scenes.css's
const SCROLL_DRIVEN = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

// Nothing to watch, where there is no sunrise
const NOTHING = { current: null };

/**
 * How the sun rises over a dawn (FlowScenes' sunrise): once, as the reader comes down through
 * it, and it never sets again.
 *
 * Where the scroll raises it, the CSS says where on the screen it rises (flow-scenes.css: the
 * dawn's --dawn-rise, 0 to 1, follows its view timeline), and going back up would set it again.
 * So the furthest it has come is held on the dawn (--dawn-risen; the CSS shows whichever is the
 * greater), and once it is whole it is risen (`risen`) and the scroll is let go. Only how far it
 * has come is read, nothing is measured, and only while the dawn is on the screen; as it leaves
 * the screen it is read once more, so a dawn gone by above the screen, however fast, is whole.
 * Elsewhere it rises by itself, slowly, as the dawn comes into view (`risen`, eased by the CSS).
 * Reached unseen (passed above the screen, or in a leap) or under reduced motion, it is risen
 * at once (`still`: data-arrived="still").
 *
 * dawnRef: the dawn, which the scroll-driven rise plays on.
 * on:      whether there is a sunrise at all (false: nothing is watched, and it never rises).
 * Returns { risen, still }.
 */
export function useSunrise(dawnRef, on) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const arrival = useArrival(on ? dawnRef : NOTHING, 0.2);
  const [whole, setWhole] = useState(false);
  const still = on && (reduced || arrival.still);
  const driven = on && SCROLL_DRIVEN && !still && !whole;

  useEffect(() => {
    const dawn = dawnRef.current;
    const rise = driven && dawn?.getAnimations().find((a) => a.timeline && a.timeline !== document.timeline);
    if (!rise) return;
    let most = 0;
    let frame = 0;
    // Read in a frame, after the scroll has moved the timeline, and held before it is drawn
    const read = () => {
      frame = 0;
      const now = rise.effect.getComputedTiming().progress ?? 0;
      if (now <= most) return;
      most = now;
      if (most >= 1) setWhole(true);
      else dawn.style.setProperty('--dawn-risen', most);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    const io = new IntersectionObserver(([e]) => {
      read();
      if (e.isIntersecting) window.addEventListener('scroll', onScroll, { passive: true });
      else window.removeEventListener('scroll', onScroll);
    });
    io.observe(dawn);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [driven, dawnRef]);

  return { risen: on && (still || whole || (!SCROLL_DRIVEN && arrival.arrived)), still };
}
