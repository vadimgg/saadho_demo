import { useEffect, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';

// How far down the screen the line's end goes along with the reader
const READ_AT = 0.68;
// How soon it comes after them, in ms: it glides where a wheel goes in steps
const FOLLOW = 170;

/**
 * A line that is walked: its end keeps to a height of the screen as one scrolls down, and never goes back. At its foot it stops.
 * Reached in a leap, or passed above the screen, it is there.
 *
 * way:   what holds it (its size is watched);  line: the picture, cut off below its end;  light: goes with that end
 * marks: the steps' marks, in order
 * Returns { reached, isCome }: how many marks its end has passed, and whether it has come to its foot. Under reduced motion all of it is there.
 */
export function useWalkedLine({ way, line, light, marks }) {
  const isReduced = useReducedMotion();
  const [reached, setReached] = useState(0);
  const [isCome, setCome] = useState(false);

  useEffect(() => {
    const whole = way.current;
    const thread = line.current;
    const end = light.current;
    const isPlain = isReduced || isCome;
    let length = 0;
    let at = [];
    let walked = 0;
    let frame = 0;
    let since = 0;

    const draw = () => {
      thread.style.clipPath = walked < length ? `inset(0 0 ${length - walked}px)` : '';
      end.style.transform = `translateY(${walked}px)`;
      setReached((n) => Math.max(n, at.filter((y) => y <= walked).length));
      if (walked >= length) setCome(true);
    };

    const step = (now) => {
      frame = 0;
      const top = thread.getBoundingClientRect().top;
      const height = window.innerHeight;
      const goal = Math.min(length, Math.max(walked, height * READ_AT - top));
      // A leap: what was passed unseen is there, and only the rest of the way is seen
      if (goal - walked > height) walked = goal - height * 0.25;
      const passed = since ? Math.min(now - since, 64) : 16;
      walked += (goal - walked) * (1 - Math.exp(-passed / FOLLOW));
      const isThere = goal - walked < 0.4;
      if (isThere) walked = goal;
      draw();
      since = isThere ? 0 : now;
      if (!isThere) frame = requestAnimationFrame(step);
    };
    const go = () => {
      if (!isPlain) frame ||= requestAnimationFrame(step);
    };

    const measure = () => {
      const { top, height } = thread.getBoundingClientRect();
      length = height;
      at = marks.current.map((mark) => {
        const box = mark.getBoundingClientRect();
        return box.top + box.height / 2 - top;
      });
      if (isPlain) {
        walked = length;
        draw();
      } else go();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(whole);
    window.addEventListener('scroll', go, { passive: true });
    return () => {
      sizes.disconnect();
      window.removeEventListener('scroll', go);
      cancelAnimationFrame(frame);
    };
  }, [way, line, light, marks, isReduced, isCome]);

  return { reached, isCome };
}
