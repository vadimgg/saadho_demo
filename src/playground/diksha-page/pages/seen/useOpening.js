import { useEffect } from 'react';
import { useReducedMotion } from '#lib/hooks.js';

/** The line of light begins as the stage has come up to here, in screens from the top of the window. */
const BEGINS = 0.45;
/** How closely the opening follows the reader, ms: near enough to be the hand's own pace, soft enough that a wheel's notches don't show. */
const FOLLOWS = 130;
/** …and the least time the whole of it takes, ms: one who hurries still meets his eyes. */
const LEAST = 2600;
/** From here on the words in the open photograph are there, and answer. */
const IS_OPEN = 0.9;

/**
 * Opens the photograph as one scrolls: writes how far it is, 0 to 1, as --seen-at on `roomRef`'s element, and `data-open` once its words are there. What happens
 * when is in seen-gaze.css alone.
 *
 * It only ever opens: on the way up it stays as it is. Once it has gone by above the window, the room it took to open is given back (data-seen), where the
 * browser holds the page still meanwhile (scroll anchoring), so that on the way up it is one screen like any other.
 * Something in it that takes the focus opens it at once. Under reduced motion it does nothing: there the photograph is open.
 */
export function useOpening(roomRef) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const room = roomRef.current;
    if (!room || reduced) return undefined;
    let most = 0;
    let shown = 0;
    let frame = 0;
    let before = 0;

    const show = (at) => {
      shown = at;
      room.style.setProperty('--seen-at', at.toFixed(5));
      room.toggleAttribute('data-open', at >= IS_OPEN);
    };

    const step = (now) => {
      const passed = Math.min(now - before, 50);
      before = now;
      const left = most - shown;
      const next = left < 0.0004 ? most : shown + Math.min(left * (1 - Math.exp(-passed / FOLLOWS)), passed / LEAST);
      show(next);
      frame = next < most ? requestAnimationFrame(step) : 0;
    };

    const read = () => {
      const { top, bottom, height } = room.getBoundingClientRect();
      const screen = window.innerHeight;
      const lead = screen * BEGINS;
      most = Math.max(most, Math.min((lead - top) / (lead + height - screen), 1));
      if (bottom <= 0) {
        // Gone by, however fast: it is open
        cancelAnimationFrame(frame);
        frame = 0;
        show(1);
        most = 1;
        if (CSS.supports('overflow-anchor: auto')) room.setAttribute('data-seen', '');
        stop();
      } else if (most > shown && !frame) {
        before = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    const openNow = () => {
      most = 1;
      show(1);
    };

    const near = new IntersectionObserver(([e]) => {
      read();
      if (e.isIntersecting && most < 1) window.addEventListener('scroll', read, { passive: true });
    });
    const stop = () => {
      near.disconnect();
      window.removeEventListener('scroll', read);
    };

    near.observe(room);
    room.addEventListener('focusin', openNow);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      room.removeEventListener('focusin', openNow);
    };
  }, [roomRef, reduced]);
}
