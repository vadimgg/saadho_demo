import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paintedOver } from '../paintedOver.js';
import { stayOf } from '../useStays.js';

/** The canvas has at most this many points. */
const MOST_POINTS = 5_000_000;
/** Without the canvas: how long the full moon is looked at, in ms. */
const LOOKED_AT = 1200;

/** When the browser has nothing else to do; soon, in any case. */
const atLeisure = () => new Promise((done) => {
  if ('requestIdleCallback' in window) requestIdleCallback(done, { timeout: 600 });
  else setTimeout(done, 60);
});
const loaded = (el, isThere) => (isThere ? undefined : new Promise((done, fail) => {
  el.addEventListener('load', done, { once: true });
  el.addEventListener('error', fail, { once: true });
}));

/**
 * Draws the night under the first screen, and how far it has come by a pace. All is made ready while the first screen is looked at: the pictures are decoded beside the page's own work, given to the
 * graphics card one at a time, and a frame is drawn that nobody sees. From then on a movement costs one drawing, and the page is never laid out for it.
 *
 * canvas, images   refs, as usePaintedOver's
 * room             ref: the element in which the picture stays (useStays)
 * pace             () => ({ step(at, seconds, letsGo) }), which returns { light, night, powder, rests }: how far each has come, 0 to 1, and whether it stands still until one scrolls again.
 *                  at: how far one has scrolled, in screens: 0 at the top, 1 when the first screen has left; letsGo: where the picture lets go of the screen
 *
 * Returns 'moon' (not ready yet), 'painting' (the canvas is seen), or, for reduced motion and where there is no WebGL, 'ash' after a while: the one picture goes as the other comes (painted-night.css).
 */
export function useFlow({ canvas, images, room, pace }) {
  const [state, setState] = useState('moon');

  useEffect(() => {
    const el = canvas.current;
    let isOver = false;
    let sheet;
    let frame = 0;
    let wait;
    let last = 0;
    let drawn = '';
    let top = 0;
    let screen = 1;
    let letsGo = 2;
    const goes = pace();

    const at = () => 1 + (scrollY - top) / screen;
    const measure = () => {
      screen = innerHeight;
      top = room.current.getBoundingClientRect().top + scrollY;
      letsGo = 1 + stayOf(room.current) / screen;
      if (!sheet) return;
      const { clientWidth: w, clientHeight: h } = el;
      const k = Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (w * h)));
      if (Math.abs(el.width - w * k) < 2 && Math.abs(el.height - h * k) < 2) return;
      sheet.size(w * k, h * k);
      drawn = '';
      wake();
    };
    const run = (now) => {
      const seconds = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      const { light, night, powder, rests } = goes.step(at(), seconds, letsGo);
      const how = `${light.toFixed(4)} ${night.toFixed(4)} ${powder.toFixed(4)}`;
      if (how !== drawn) sheet.draw(night, powder, light);
      drawn = how;
      last = rests ? 0 : now;
      frame = rests ? 0 : requestAnimationFrame(run);
    };
    const wake = () => {
      if (sheet && !frame) frame = requestAnimationFrame(run);
    };
    const plainly = () => {
      if (isOver || wait || at() < 0.9) return;
      wait = setTimeout(() => setState('ash'), LOOKED_AT);
    };
    let onScroll = wake;

    async function prepare() {
      await loaded(window, document.readyState === 'complete');
      const made = paintedOver(el);
      if (!made) throw new Error('no WebGL');
      for (const [name, img] of Object.entries(images.current)) {
        await loaded(img, img.complete && img.naturalWidth);
        const picture = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
        await atLeisure();
        if (isOver) return;
        made.give(name, picture);
        picture.close();
      }
      sheet = made;
      measure();
      run(performance.now());
      setState('painting');
    }

    const sizes = new ResizeObserver(measure);
    sizes.observe(room.current);
    measure();
    const listen = () => onScroll();
    addEventListener('scroll', listen, { passive: true });
    addEventListener('resize', measure);
    const noCanvas = () => {
      onScroll = plainly;
      plainly();
    };
    if (prefersReducedMotion()) noCanvas();
    else prepare().catch(() => !isOver && noCanvas());

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      clearTimeout(wait);
      sizes.disconnect();
      removeEventListener('scroll', listen);
      removeEventListener('resize', measure);
      sheet?.end();
    };
  }, [canvas, images, room, pace]);

  return state;
}
