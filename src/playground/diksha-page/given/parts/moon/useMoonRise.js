import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { moonLight } from './moonLight.js';

/** The moon comes up in this many seconds. */
const RISE = 2.6;
/** What there is to draw is kept under this many of the screen's own points: a phone's long sky at full sharpness would be four times as much. */
const MOST_POINTS = 4_200_000;
/** The thin cloud before the moon goes this far to and fro (in the clouds' widths), in this many seconds. */
const DRIFT = { far: 0.09, seconds: 150 };

/** A moon that comes from lower down is this long on its way: its light is there before it. */
const WAY = 5.2;
/** Drawn wider than this on the screen, it needs the larger picture kept fine. */
const FINE = 900;

const smooth = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** How far the clouds of the page are lit when the moon is: they have their light from it, so they are never ahead of it. */
const cloudsLit = (light) => light ** 1.7;
const rgb = (colour) => colour.match(/[\d.]+/g).slice(0, 3).map(Number);
/** Gently off, and slower and slower to its place. */
const calm = (t) => 1 - (1 - smooth(t)) ** 1.6;

/**
 * The full moon comes up in its light, once, as the reader comes to it; then only the thin cloud before it goes on. Drawn as long as it is on the screen or close to it.
 *
 * canvas   what it is drawn in
 * place    the element the moon stands in: its middle and its width are the moon's, measured as the page's layout changes, never as it scrolls
 * face     the <img> of the moon, which stands there where nothing is drawn
 * clouds   the element that holds the page's picture of the clouds (its first img), where the sky has one
 * sky      what it comes up in (pictures.js, SKIES). The same object each time
 * arrived  the reader has come to it;  isStill: they came to it unseen, so it is up already
 *
 * Returns 'waiting' | 'drawn' | 'plain': plain where the browser has no WebGL, and the still picture stands instead.
 * `--moon-lit` on the place says how far the clouds of the page are lit (moon-sky.css).
 * Reduced motion: the moon stands in its place and nothing goes by; only the light comes up.
 */
export function useMoonRise({ canvas, place, face, clouds, sky, arrived, isStill }) {
  const [state, setState] = useState('waiting');
  // What the running loop reads: the reader comes while it runs
  const live = useRef({ arrived, isStill });
  const wake = useRef(null);

  useEffect(() => {
    live.current = { arrived, isStill };
    wake.current?.();
  }, [arrived, isStill]);

  useEffect(() => {
    const still = prefersReducedMotion();
    const box = canvas.current;
    const { behind, veils, lower } = sky;
    const END = lower ? WAY : RISE;
    let light, moon, cloudsAt, frame, up = 0, last = 0, isNear = false, isOver = false, clock = 0, half = false;

    function measure() {
      const from = box.getBoundingClientRect();
      const { width, height } = from;
      if (!width || !height) return;
      const at = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - from.left, y: r.top - from.top, w: r.width, h: r.height };
      };
      const m = at(place.current);
      moon = { x: m.x + m.w / 2, y: m.y + m.h / 2, r: m.w / 2 };
      cloudsAt = behind ? at(clouds.current.querySelector('img')) : { x: moon.x + (veils.x - veils.w / 2) * m.w, y: moon.y + (veils.y - veils.w / 4) * m.w, w: veils.w * m.w, h: (veils.w / 2) * m.w };
      light.size(width, height, Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (width * height))));
      draw();
    }
    function draw() {
      if (!moon) return;
      const lit = smooth(up / RISE);
      place.current.style.setProperty('--moon-lit', cloudsLit(lit).toFixed(3));
      light.draw(
        { ...moon, y: moon.y + (still ? 0 : lower * 2 * moon.r * (1 - calm(up / WAY))), light: lit },
        { clouds: cloudsAt, drift: still ? 0 : DRIFT.far * Math.sin((clock / DRIFT.seconds) * Math.PI * 2) },
      );
    }

    function run(now) {
      frame = requestAnimationFrame(run);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      const isUp = up >= END;
      // Once it has come, only the thin cloud goes on: half as often is enough for that
      half = !half;
      if (isUp && half) return;
      last = now;
      clock += dt;
      if (live.current.arrived) up += dt;
      draw();
      if (still && up >= END) cancelAnimationFrame(frame);
    }
    function go() {
      if (!light || isOver) return;
      // Come to unseen, or left behind before it was up: it is as it is at the end
      if (live.current.arrived && (live.current.isStill || (!isNear && last))) up = END;
      cancelAnimationFrame(frame);
      last = 0;
      if (!isNear || (still && up >= END)) draw();
      else frame = requestAnimationFrame(run);
    }
    wake.current = go;

    const near = new IntersectionObserver(([e]) => {
      isNear = e.isIntersecting;
      if (!isNear && live.current.arrived && light) up = END;
      go();
    }, { rootMargin: '80px' });
    const sizes = new ResizeObserver(() => light && measure());

    async function made() {
      // The one picture is both the still moon and what is drawn: the browser has chosen how large it need be, and fetches it once
      const picture = face.current;
      picture.loading = 'eager';
      await picture.decode();
      const isFine = picture.getBoundingClientRect().width * Math.min(devicePixelRatio, 2) > FINE;
      return moonLight(box, { face: picture, clouds: (behind ?? veils).src, sky, isFine, night: rgb(getComputedStyle(place.current).color) });
    }
    made()
      .catch(() => null)
      .then((drawn) => {
        if (isOver) return;
        if (!drawn) {
          setState('plain');
          return;
        }
        light = drawn;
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
  }, [canvas, place, face, clouds, sky]);

  return state;
}
