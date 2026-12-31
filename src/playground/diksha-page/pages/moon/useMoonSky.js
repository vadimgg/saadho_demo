import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { moonLight } from './moonLight.js';

/** What there is to draw is kept under this many of the screen's own points: a phone's long sky at full sharpness would be four times as much. */
const MOST_POINTS = 4_200_000;
/** The thin cloud before the moon goes this far to and fro (in the clouds' widths), in this many seconds. */
const DRIFT = { far: 0.09, seconds: 150 };

const rgb = (colour) => colour.match(/[\d.]+/g).slice(0, 3).map(Number);

/**
 * Draws a moon and its light into a section's sky (MoonSky), as long as it is on the screen or close to it.
 *
 * sky      the box the canvas fills; its `color` in CSS is the night the moon stands in
 * canvas, clouds   the canvas, and the picture of the clouds its light falls on
 * places   a ref with the elements the moon stands in, in order: its middle and its width are theirs, measured as the page's layout changes, never as it scrolls
 * way      what it does (moonWays.js)
 * reached  how many of the places the reader has come to;  isStill: they came to them unseen, so all is as it is at the end
 *
 * Returns 'waiting' | 'drawn' | 'plain': plain where the browser has no WebGL, and the still pictures stand instead.
 * Reduced motion: the moons are where they end, and stay; only their light comes up (moon-sky.css).
 */
export function useMoonSky({ sky, canvas, clouds, places, way, pictures, reached, isStill }) {
  const [state, setState] = useState('waiting');
  // What the running loop reads: how far the reader has come changes under it
  const live = useRef({ reached, isStill });
  const wake = useRef(null);

  useEffect(() => {
    live.current = { reached, isStill };
    wake.current?.();
  }, [reached, isStill]);

  useEffect(() => {
    const box = sky.current;
    const still = prefersReducedMotion();
    const s = way.begin();
    let light, at, cloudsAt, frame, last = 0, isNear = false, isOver = false, clock = 0, half = false;

    function measure() {
      const from = box.getBoundingClientRect();
      const { width, height } = from;
      if (!width || !height) return;
      at = places.current.filter(Boolean).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - from.left + r.width / 2, y: r.top - from.top + r.height / 2, r: r.width / 2 };
      });
      const c = clouds.current.getBoundingClientRect();
      cloudsAt = { x: c.left - from.left, y: c.top - from.top, w: c.width, h: c.height };
      light.size(width, height, Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (width * height))));
      draw();
    }
    const draw = () => light.draw(way.moons(s, at), { clouds: cloudsAt, drift: DRIFT.far * Math.sin((clock / DRIFT.seconds) * Math.PI * 2) });

    function run(now) {
      frame = requestAnimationFrame(run);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      const isDone = way.isDone(s, at);
      // Once it has come, only the thin cloud goes on: half as often is enough for that
      half = !half;
      if (isDone && half) return;
      last = now;
      clock += dt;
      if (!isDone) way.step(s, dt, at, live.current.reached);
      draw();
    }
    function go() {
      if (!light || isOver) return;
      const { reached: come, isStill: unseen } = live.current;
      // Come to unseen, or left behind before it was done: it is as it is at the end
      if (come && (still || unseen || (!isNear && last))) way.end(s, come);
      cancelAnimationFrame(frame);
      last = 0;
      if (still || !isNear) draw();
      else frame = requestAnimationFrame(run);
    }
    wake.current = go;

    const near = new IntersectionObserver(([e]) => {
      isNear = e.isIntersecting;
      if (!isNear && live.current.reached && light) way.end(s, live.current.reached);
      go();
    }, { rootMargin: '80px' });
    const sizes = new ResizeObserver(() => light && measure());

    moonLight(canvas.current, { ...pictures, night: rgb(getComputedStyle(box).color) })
      .catch(() => null)
      .then((made) => {
        if (isOver) return;
        if (!made) {
          setState('plain');
          return;
        }
        light = made;
        measure();
        sizes.observe(box);
        near.observe(box);
        setState('drawn');
      });

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      sizes.disconnect();
      wake.current = null;
    };
  }, [sky, canvas, clouds, places, way, pictures]);

  return state;
}
