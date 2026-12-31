import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { afterTransitions, drawn, prefersReducedMotion } from '#lib/motion.js';
import { picture } from './pictures.js';
import { goldFall, GOLD } from './goldFall.js';
import before from './before/before.webp?url';
import './hand-scene.css';

const PHOTO = picture('glimpse-offering');
// The longest the words wait for the picture, on a slow line; the gold falls once it is there
const LONGEST_MS = 1500;
const share = (px, of) => `${((px / of) * 100).toFixed(3)}%`;
const PLACE = {
  left: share(GOLD.left, PHOTO.width),
  top: share(GOLD.top, PHOTO.height),
  width: share(GOLD.width, PHOTO.width),
  height: share(GOLD.height, PHOTO.height),
};

/**
 * The hand and the gold. The photograph lies there with its own part over it as it was before the gold fell (`before`); as the page opens the gold falls once,
 * out of the fingers and down, slows, and hangs where the camera saw it. After that there is only the photograph.
 *
 * nameRef:    the element the gold falls onto
 * onLands():  as the first of it is there. Called once, whatever happens: also where the gold can't be drawn, or the picture is long in coming.
 *             Keep it stable (useCallback)
 *
 * Reduced motion, or a browser without WebGL 2: nothing falls. The gold comes up where it hangs, by its light, and the name with it.
 */
export function HandScene({ nameRef, onLands }) {
  const photo = useRef(null);
  const dark = useRef(null);
  const canvas = useRef(null);
  // waits: for the pictures; falls; there: the photograph alone
  const [state, setState] = useState('waits');

  useEffect(() => {
    let isHere = true;
    let frame = 0;
    let fall = null;
    let hasLanded = false;
    const lands = () => {
      if (hasLanded || !isHere) return;
      hasLanded = true;
      onLands();
    };
    const late = setTimeout(lands, LONGEST_MS);

    const begin = () => {
      if (!isHere) return;
      clearTimeout(late);
      const el = canvas.current;
      const box = el.getBoundingClientRect();
      const sharp = Math.min(1, (box.width * window.devicePixelRatio) / GOLD.width);
      el.width = Math.round(GOLD.width * sharp);
      el.height = Math.round(GOLD.height * sharp);
      fall = prefersReducedMotion() ? null : goldFall(el, photo.current, dark.current);
      if (!fall) {
        setState('there');
        lands();
        return;
      }
      // The top of the letters, in the photograph's own px. The canvas keeps its place on the photograph, so what the page has scrolled is no matter
      const letters = nameRef.current.getBoundingClientRect();
      const reached = fall.reaches(((letters.top + letters.height * 0.2 - box.top) / box.height) * GOLD.height);
      fall.draw(0);
      setState('falls');
      let since = null;
      const step = (now) => {
        since ??= now;
        const s = (now - since) / 1000;
        fall.draw(Math.min(s, fall.seconds));
        if (s >= reached) lands();
        if (s < fall.seconds) frame = requestAnimationFrame(step);
        else {
          setState('there');
          // Once the canvas has gone, what it held can go too
          drawn().then(() => afterTransitions(el)).then(() => fall.end());
        }
      };
      frame = requestAnimationFrame(step);
    };

    Promise.all([photo.current.decode(), dark.current.decode()]).then(begin, () => {
      if (isHere) setState('there');
      lands();
    });
    return () => {
      isHere = false;
      clearTimeout(late);
      cancelAnimationFrame(frame);
      fall?.end();
    };
  }, [nameRef, onLands]);

  return (
    <div className={cx('hand-scene', `is-${state}`)}>
      <div className="hand-scene__frame">
        <img ref={photo} className="hand-scene__photo" src={PHOTO.src} alt={PHOTO.alt} width={PHOTO.width} height={PHOTO.height} fetchPriority="high" decoding="async" />
        <img ref={dark} className="hand-scene__before" src={before} alt="" style={PLACE} fetchPriority="high" decoding="async" />
        <canvas ref={canvas} className="hand-scene__gold" style={PLACE} aria-hidden="true" />
      </div>
    </div>
  );
}
