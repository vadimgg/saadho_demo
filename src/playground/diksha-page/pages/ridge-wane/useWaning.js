import { useEffect, useState } from 'react';
import { SKIES } from '../../given/parts/moon/pictures.js';
import { moonLight } from '../../given/parts/moon/moonLight.js';
import { starLight } from './starLight.js';

/** Of the way the picture stands still: first the moon stays full, and at the end nothing changes any more. */
const WANES = { from: 0.13, to: 0.86 };
/** What is left of it: 0 full, 1 dark. And how low its light is then (radians). */
const LAST = { turn: 0.84, tilt: 0.733 };
/** How softly it follows the reader (a second), and the most it ever goes: nobody makes it leap. */
const FOLLOWS = 3.4, AT_MOST = 0.62;
/** What there is to draw is kept under this many of the screen's own points. */
const MOST_POINTS = 4_200_000;
/** One thin cloud, which stands still, so that the moon is the one of `ridge`. */
const SKY = { ...SKIES.range, thick: 0.3 };

const within = (t) => Math.min(1, Math.max(0, t));
const rgb = (colour) => colour.match(/[\d.]+/g).slice(0, 3).map(Number);

/**
 * The moon wanes as the reader scrolls, and the stars come. From this moment onward only: scrolled back, it does not come again. Passed by, or come to from below, it is as it is at the end.
 *
 * way     the element the picture stands still in: what it is higher than the picture is how long that lasts
 * stage   the picture;  `--moonlight` on it says how much of the moon's light is left, 1–0
 * stars, moon   the two canvases;  spot: the element the moon stands in, as wide as it is;  face: the <img> of the moon
 *
 * Returns 'waiting' | 'drawn' | 'plain': plain where the browser has no WebGL, and the picture of the end stands instead (wane-sky.css).
 * Nothing travels in it, only light changes: with reduced motion it is the same.
 */
export function useWaning({ way, stage, stars, moon, spot, face }) {
  const [state, setState] = useState('waiting');

  useEffect(() => {
    let sky, light, places, frame = 0, last = 0, to = 0, is = 0, isOver = false;

    function draw() {
      if (!places) return;
      // How much of it is lit goes with the cosine: so its light goes evenly
      const turn = (Math.acos(1 - is * (1 - Math.cos(LAST.turn * Math.PI))) / Math.PI);
      const full = 0.5 + 0.5 * Math.cos(turn * Math.PI);
      const least = 0.5 + 0.5 * Math.cos(LAST.turn * Math.PI);
      stage.current.style.setProperty('--moonlight', (((full - least) / (1 - least)) ** 1.15).toFixed(4));
      const { inMoon: m, inStars } = places;
      light.draw({ ...m, light: 1, turn, tilt: LAST.tilt }, { clouds: { x: m.x - 3.2 * m.r, y: m.y - 1.66 * m.r, w: 6.8 * m.r, h: 3.4 * m.r } });
      sky.draw({ come: is, middle: inStars.x, from: places.from, moon: inStars });
    }
    function measure() {
      const at = spot.current.getBoundingClientRect();
      const seen = (canvas) => {
        const box = canvas.getBoundingClientRect();
        return { box, x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2, r: at.width / 2 };
      };
      const inMoon = seen(moon.current), inStars = seen(stars.current);
      if (!inMoon.box.width || !at.width) return;
      for (const [drawn, { box }] of [[light, inMoon], [sky, inStars]]) {
        drawn.size(box.width, box.height, Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (box.width * box.height))));
      }
      places = { inMoon, inStars, from: stage.current.getBoundingClientRect().top - inStars.box.top };
      draw();
    }

    function run(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      is += Math.min((to - is) * (1 - Math.exp(-FOLLOWS * dt)), AT_MOST * dt);
      if (to - is < 0.0008) is = to;
      draw();
      if (is < to) frame = requestAnimationFrame(run);
      else {
        frame = last = 0;
        if (is === 1) leave();
      }
    }
    function read() {
      const { top, bottom, height } = way.current.getBoundingClientRect();
      const gone = within((-top / (height - stage.current.offsetHeight) - WANES.from) / (WANES.to - WANES.from));
      to = Math.max(to, bottom < 0 ? 1 : gone);
      if (bottom < 0) is = 1;
      if (!frame && places && (is < to || bottom < 0)) frame = requestAnimationFrame(run);
    }
    const leave = () => removeEventListener('scroll', read);
    const sizes = new ResizeObserver(() => measure());

    async function made() {
      const picture = face.current;
      picture.loading = 'eager';
      await picture.decode();
      const night = rgb(getComputedStyle(stage.current).color);
      light = await moonLight(moon.current, { face: picture, clouds: SKY.veils.src, sky: SKY, isFine: false, night });
      sky = light && starLight(stars.current);
      return Boolean(sky);
    }
    made()
      .catch(() => false)
      .then((isMade) => {
        if (isOver) return;
        setState(isMade ? 'drawn' : 'plain');
        if (!isMade) return;
        sizes.observe(stage.current);
        measure();
        addEventListener('scroll', read, { passive: true });
        read();
      });

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      leave();
    };
  }, [way, stage, stars, moon, spot, face]);

  return state;
}

