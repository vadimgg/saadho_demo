import { useEffect, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { remainsLight } from './remainsLight.js';

/** What there is to draw is kept under this many of the screen's own points. */
const MOST_POINTS = 4_200_000;
/** Of the stay: for so long it is full, and by there only the ash is left. */
const BEGINS = 0.03;
const DUE = 0.86;
/** How softly it follows the reader, and the least time all of it takes, however one hurries (s). */
const PULL = 4.5;
const LEAST = 2.4;

const clamp = (x) => Math.max(0, Math.min(1, x));

/**
 * Lets the moon go as one scrolls, once, and never back: what has gone is gone. It follows softly, and goes on to where the reader is if they are quicker. Passed in one leap, or come to
 * from below, it has all gone already. Reduced motion: the full moon stands there, and as one reaches it its light goes out over what is left (remains-sky.css).
 *
 * room    the part, taller than what stands in it by the stay;  stage: what stands in it
 * canvas, painting   the canvas, and the picture of the night it lies on, which says where
 *
 * Returns 'waiting' | 'drawn' | 'gone' | 'plain': plain where the browser has no WebGL; gone, reduced motion's end.
 */
export function useGoing({ room, stage, canvas, painting }, pictures) {
  const isReduced = useReducedMotion();
  const [state, setState] = useState('waiting');

  useEffect(() => {
    let light, where, frame = 0, last = 0, pace = 0, isOver = false, isNear = false, gone = 0, isFirst = true;
    const sheet = canvas.current;

    function measure() {
      const box = sheet.getBoundingClientRect();
      const of = painting.current.getBoundingClientRect();
      if (!box.width || !box.height) return;
      where = { x: of.left - box.left, y: of.top - box.top, w: of.width };
      light.size(box.width, box.height, Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (box.width * box.height))));
      light.draw(gone, where);
    }
    /** How much of it the reader has come to, 0 to 1. */
    function due() {
      const all = room.current.getBoundingClientRect();
      const stands = stage.current.getBoundingClientRect();
      const stay = all.height - stands.height;
      // How far what stands still has gone down its room, whatever it stands at
      return stay < 1 ? Number(all.top < 0) : clamp(((stands.top - all.top) / stay - BEGINS) / (DUE - BEGINS));
    }
    function step(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const left = due() - gone;
      if (left > 0) {
        pace += (Math.min(1 / LEAST, left * PULL) - pace) * Math.min(1, dt * 6);
        gone = left < 0.0006 ? gone + left : Math.min(1, gone + pace * dt);
        light.draw(gone, where);
      }
      if (left > 0.0006 && gone < 1 && isNear) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        last = 0;
        pace = 0;
      }
    }
    function go() {
      if (!light || gone >= 1) return;
      const isPassed = room.current.getBoundingClientRect().bottom < 0;
      if (isPassed || (isFirst && due() >= 1)) {
        gone = 1;
        light.draw(gone, where);
      } else if (isNear && !frame) frame = requestAnimationFrame(step);
      isFirst = false;
    }

    const near = new IntersectionObserver(([e]) => {
      isNear = e.isIntersecting;
      go();
    });
    // Reduced motion: once most of the sky is there
    const arrival = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      arrival.disconnect();
      setState('gone');
    }, { rootMargin: '0px 0px -62% 0px' });
    const sizes = new ResizeObserver(() => light && measure());
    const onLost = () => setState('plain');

    sheet.addEventListener('webglcontextlost', onLost);
    remainsLight(sheet, pictures)
      .catch(() => null)
      .then((made) => {
        if (isOver) return;
        if (!made) {
          setState('plain');
          return;
        }
        light = made;
        measure();
        sizes.observe(sheet);
        setState('drawn');
        if (isReduced) {
          arrival.observe(room.current);
          return;
        }
        near.observe(room.current);
        addEventListener('scroll', go, { passive: true });
      });

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      arrival.disconnect();
      sizes.disconnect();
      sheet.removeEventListener('webglcontextlost', onLost);
      removeEventListener('scroll', go);
    };
  }, [room, stage, canvas, painting, pictures, isReduced]);

  return state;
}
