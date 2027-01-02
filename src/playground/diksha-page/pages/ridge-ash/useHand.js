import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { ALL_OVER, ashPainter } from './ashPainter.js';

/** The moon is seen whole this long before the hand comes, s. */
const MOON_STAYS = 1.6;
/** Reduced motion: the moon's light goes, and comes again on the lines, s. */
const LIGHT_GOES = 1.6;
const LIGHT_COMES = 2.4;

const ease = (t) => t * t * (3 - 2 * t);

/**
 * The moon in ash, and the hand that goes through it: once, by itself, when the moon has been whole on the screen for a good moment. It is never undone. Whoever passed it, came to it
 * from below or leapt over it finds the three lines. Nothing is drawn any more once the last grain has come down.
 * Reduced motion: nothing travels; the moon's light goes out, and when it comes again the lines are there.
 *
 * canvas: what it is drawn in;  moon: an element as wide and high as the moon, where it stands;  stone: the element that has the rock as its background, and its grain on ::after
 * ash, hand, still: of pictures.js, ASH;  grain, wall: STONE's
 * Returns whether the browser can't draw it: the still lines stand there instead.
 */
export function useHand({ canvas, moon, stone, ash, hand, grain, wall }) {
  const [isPlain, setPlain] = useState(false);

  useEffect(() => {
    const still = prefersReducedMotion();
    const end = still ? LIGHT_GOES + LIGHT_COMES : ALL_OVER;
    let painter, frame = 0, last = 0, seen = 0, time = -1, isOver = false;

    function draw() {
      if (!still || time < 0) painter.draw(time);
      else if (time < LIGHT_GOES) painter.draw(-1, 1 - ease(time / LIGHT_GOES));
      else painter.draw(ALL_OVER, ease(Math.min(1, (time - LIGHT_GOES) / LIGHT_COMES)));
    }
    function measure() {
      const from = canvas.current.getBoundingClientRect();
      const on = stone.current.getBoundingClientRect();
      const m = moon.current.getBoundingClientRect();
      if (!from.width) return;
      // The stone's two pictures, as the page lays them: from the middle of its upper edge (ash-wall.css)
      const width = parseFloat(getComputedStyle(stone.current).backgroundSize);
      const tile = parseFloat(getComputedStyle(stone.current, '::after').backgroundSize);
      painter.fit({
        moon: { x: m.left - from.left, y: m.top - from.top, width: m.width },
        stone: { x: from.left - (on.left + on.width / 2), y: from.top - on.top, tile, width },
      });
      draw();
    }
    function settle() {
      time = end;
      cancelAnimationFrame(frame);
      frame = 0;
      draw();
    }
    function step(now) {
      frame = requestAnimationFrame(step);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (time < 0) {
        const { top, bottom } = moon.current.getBoundingClientRect();
        // Gone by above: it has happened
        if (bottom < 0) settle();
        else if (top >= 0 && bottom <= window.innerHeight) seen += dt;
        if (seen >= MOON_STAYS) time = 0;
        return;
      }
      time += dt;
      if (time >= end) settle();
      else draw();
    }

    // Watched only near the screen; what was begun or passed there is whole when one comes back
    const near = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (time >= end) return;
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
      else if (time >= 0 || entry.boundingClientRect.bottom < 0) settle();
    });
    const sizes = new ResizeObserver(measure);
    const onLost = () => setPlain(true);

    const box = canvas.current;
    box.addEventListener('webglcontextlost', onLost);
    ashPainter(box, { ash, hand, grain, wall })
      .catch(() => null)
      .then((made) => {
        if (isOver) return;
        if (!made) {
          setPlain(true);
          return;
        }
        painter = made;
        measure();
        sizes.observe(box);
        sizes.observe(stone.current);
        near.observe(moon.current);
      });

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      sizes.disconnect();
      box.removeEventListener('webglcontextlost', onLost);
    };
  }, [canvas, moon, stone, ash, hand, grain, wall]);

  return isPlain;
}
