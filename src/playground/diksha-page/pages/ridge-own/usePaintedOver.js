import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paintedOver } from './paintedOver.js';
import { stayOf } from './useStays.js';

/* In seconds: how long the full moon is looked at, how long it takes to go, how long there is nothing, and how long the three strokes take with the light after them */
const TIMES = { full: 1.8, goes: 4.6, nothing: 0.8, ash: 4 };
const GOES = TIMES.full;
const NOTHING = GOES + TIMES.goes;
const ASH = NOTHING + TIMES.nothing;
const END = ASH + TIMES.ash;
/** Scrolling carries it along: how far it is at least, [share of the way the picture stays, second]. It never goes more than MOST times as fast as by itself. */
const BY_SCROLL = [[0, 0], [0.06, GOES], [0.48, NOTHING], [0.52, ASH], [1, END]];
const MOST = 4.5;
/** The way begins with the picture's top this far down the screen, and ends as the picture lets go of it. */
const FROM = 0.34;
/** The canvas has at most this many points. */
const MOST_POINTS = 5_000_000;

/** Begins and ends gently, and is even between. */
const gentle = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return 0.55 * c + 0.45 * c * c * (3 - 2 * c);
};

function secondAt(share) {
  const i = BY_SCROLL.findIndex(([at]) => at >= Math.min(1, share));
  if (i < 1) return 0;
  const [[a, from], [b, to]] = [BY_SCROLL[i - 1], BY_SCROLL[i]];
  return from + ((to - from) * (Math.min(1, share) - a)) / (b - a);
}

/** How far along its way the picture is, 0 to 1 and on. */
const shareOf = (room) => {
  const from = innerHeight * FROM;
  return (from - room.getBoundingClientRect().top) / (from + stayOf(room));
};

/**
 * The moon goes and the ash comes, once, from when the reader is there. It plays by itself; and who scrolls on meanwhile carries it along, softly, so that it is done as the picture lets go of the screen.
 * It never goes back.
 *
 * canvas, images   refs: the canvas, and { moon, dark, ash, when }, the <img> elements the sheet is drawn from
 * room             ref: the element in which the picture stays (useStays)
 * arrived, still   useArrival's: `still`, they came to it unseen, and it is as it is at the end
 *
 * Returns 'moon' (it waits), 'painting' (the canvas is seen) or 'ash' (it is done: the last picture stands there, as an image). Left before it was done, it is done.
 * Reduced motion, or no WebGL: nothing is drawn; the one picture goes as the other comes (painted-night.css).
 */
export function usePaintedOver({ canvas, images, room, arrived, still }) {
  const [state, setState] = useState('moon');

  useEffect(() => {
    if (!arrived) return undefined;
    if (still) {
      setState('ash');
      return undefined;
    }
    let isOver = false;
    let frame;
    let wait;
    let sheet;
    const el = canvas.current;
    const done = () => {
      cancelAnimationFrame(frame);
      if (!isOver) setState('ash');
    };
    const plainly = () => {
      wait = setTimeout(done, TIMES.full * 1000);
    };
    // Gone off the screen: nobody waits for the rest
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && done());

    async function begin() {
      if (prefersReducedMotion()) {
        plainly();
        return;
      }
      const from = performance.now();
      const all = Object.entries(images.current);
      await Promise.all(all.map(([, img]) => img.decode()));
      if (isOver) return;
      sheet = paintedOver(el, Object.fromEntries(all));
      if (!sheet) {
        plainly();
        return;
      }
      const { clientWidth: w, clientHeight: h } = el;
      const k = Math.min(devicePixelRatio, 2, Math.sqrt(MOST_POINTS / (w * h)));
      sheet.size(w * k, h * k);
      sheet.draw(0, 0);
      setState('painting');
      seen.observe(el);
      // The time a slow line took counts as looking at the moon
      let t = Math.min(TIMES.full * 0.6, (performance.now() - from) / 1000);
      let last;
      const run = (now) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        t += dt * Math.min(MOST, 1 + 2.5 * Math.max(0, secondAt(shareOf(room.current)) - t));
        sheet.draw(gentle((t - GOES) / TIMES.goes), Math.min(1, Math.max(0, (t - ASH) / TIMES.ash)));
        if (t >= END) done();
        else frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    }
    begin().catch(() => !isOver && plainly());

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      clearTimeout(wait);
      seen.disconnect();
      sheet?.end();
    };
  }, [canvas, images, room, arrived, still]);

  return state;
}
