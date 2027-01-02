import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { SKY } from './pictures.js';
import { vibhutiLight } from './vibhutiLight.js';
import { ALL, lightsAt } from './vibhutiWay.js';

/** What there is to draw is kept under this many of the screen's own points. */
const MOST_POINTS = 4_200_000;

/**
 * Draws the sky of VibhutiSky: the full moon until the reader has come to it, then once what happens there (vibhutiWay.js), and from then on what stays. Nothing is drawn while nothing changes.
 *
 * canvas    what it is drawn in;  painting   the still picture of the end, which lies exactly where the painting is
 * arrived   the reader has come to it;  isStill   they came to it unseen: it is as it is at the end
 *
 * Returns 'waiting' | 'drawn' | 'plain': plain where the browser has no WebGL, and the still picture stands instead.
 */
export function useVibhutiSky({ canvas, painting, arrived, isStill }) {
  const [state, setState] = useState('waiting');
  // What the loop reads: the reader comes while it runs
  const live = useRef({ arrived, isStill });
  const wake = useRef(null);

  useEffect(() => {
    live.current = { arrived, isStill };
    wake.current?.();
  }, [arrived, isStill]);

  useEffect(() => {
    const box = canvas.current;
    const isEven = prefersReducedMotion();
    let light, frame, gone = 0, last = 0, isNear = false, isOver = false;

    const draw = () => light.draw(lightsAt(gone, isEven));
    function measure() {
      const { left, top, width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      const p = painting.current.getBoundingClientRect();
      light.size(width, height, Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (width * height))), { x: p.left - left, y: p.top - top, w: p.width, h: p.height });
      draw();
    }
    function run(now) {
      gone = Math.min(ALL, gone + (last ? Math.min(0.05, (now - last) / 1000) : 0));
      last = now;
      draw();
      if (gone < ALL) frame = requestAnimationFrame(run);
    }
    function go() {
      if (!light || !live.current.arrived) return;
      cancelAnimationFrame(frame);
      last = 0;
      // Come to unseen, or left behind before it was done: it is whole
      if (live.current.isStill || !isNear) gone = ALL;
      if (gone < ALL) frame = requestAnimationFrame(run);
      else draw();
    }
    wake.current = go;

    const near = new IntersectionObserver(([e]) => {
      isNear = e.isIntersecting;
      go();
    });
    const sizes = new ResizeObserver(measure);

    vibhutiLight(box, SKY)
      .catch(() => null)
      .then((made) => {
        if (isOver) return made?.end();
        if (!made) return setState('plain');
        light = made;
        measure();
        sizes.observe(box);
        near.observe(box);
        return setState('drawn');
      });

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      sizes.disconnect();
      wake.current = null;
    };
  }, [canvas, painting]);

  return state;
}
