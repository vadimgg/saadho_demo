import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { laidIn } from '#lib/laidIn.js';
import { ashPainter } from './ashPainter.js';

/** The first stroke begins as the mark's top has come up to here, as a share of the window; the last is due at this share of the stay. */
const BEGINS = 0.74;
const DUE = 0.74;
/** Strokes a second: the slowest, by which a stroke once begun goes on by itself, and the fastest, however one hurries. */
const SLOWEST = 0.34;
const FASTEST = 1.45;
/** How closely the hand follows the scrolling, and how softly it takes up another pace. */
const PULL = 2.8;
const GIVES = 4.5;
/** Between two strokes the hand goes back, s. */
const GOES_BACK = 0.2;
/** After the third nothing for a breath, and then the point, s. */
const BREATH = 0.85;
const POINT_TAKES = 1.5;

const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (t) => t * t * (3 - 2 * t);
const STROKES = [0, 1, 2];
const NOTHING = { begun: 0, laid: 0, isGiven: false, isStill: false };
const ALL = { begun: 3, laid: 3, isGiven: true, isStill: true };

/**
 * Lays the mark, once, as one scrolls down: the three strokes one after another, each by a hand that follows the reader, never faster than a hand goes, and
 * that finishes what it has begun. The point comes after them by itself. Then nothing is drawn any more. What one didn't see coming (the page opened further
 * down, a leap past it) is simply there. Reduced motion: each stroke comes up by its light where it lies.
 *
 * url: the picture of the ash (ash/make.mjs)
 * Returns { room, stage, canvas, isDrawn, begun, laid, isGiven, isStill }
 *   room, stage   the refs of the part, which is taller than the screen by the stay, and of what stays in it
 *   canvas        the ref of the canvas
 *   isDrawn       the canvas can be drawn on: until then, and where it can't, the plain strokes of the CSS stand for it
 *   begun, laid   how many of the strokes are begun, and laid: for their words
 *   isGiven       the point is there
 *   isStill       it was there before one came
 */
export function useLaying(url) {
  const room = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const isReduced = useReducedMotion();
  const [isDrawn, setDrawn] = useState(false);
  const [state, setState] = useState(NOTHING);
  // Kept for as long as the page is open, and never set back
  const hand = useRef({ far: 0, pace: 0, rests: 0, press: 0, waited: 0, given: 0 });

  useEffect(() => {
    const now = hand.current;
    let painter = null;
    let isHere = true;
    let isNear = false;
    let frame = 0;
    let then = 0;
    let wasDue = null;

    /** How many strokes the reader has come to, 0 to 3. */
    function due() {
      const { top, height } = room.current.getBoundingClientRect();
      const begins = laidIn(canvas.current, stage.current).y - window.innerHeight * BEGINS;
      const ends = (height - stage.current.offsetHeight) * DUE;
      return 3 * clamp((-top - begins) / (ends - begins));
    }

    function paint(time) {
      const { far, press, given } = now;
      painter.draw({
        laid: STROKES.map((i) => (isReduced ? Number(far > i) : clamp(far - i))),
        press: STROKES.map((i) => (!isReduced && far > i && far <= i + 1 ? press : 0)),
        light: STROKES.map((i) => (isReduced ? ease(clamp(far - i)) : 1)),
        given: ease(given),
        time: (time / 1000) % 60,
      });
    }

    function tell(isStill) {
      const { far, given } = now;
      const next = isStill ? ALL : { begun: Math.min(3, Math.ceil(far - 0.02)), laid: STROKES.filter((i) => far > i + 0.8).length, isGiven: given > 0.3, isStill: false };
      setState((was) => (Object.keys(next).every((key) => was[key] === next[key]) ? was : next));
    }

    function step(time) {
      frame = 0;
      const dt = Math.min(0.05, then ? (time - then) / 1000 : 0.016);
      then = time;
      const target = due();
      // Opened below it, or gone by in one leap
      const isLeapt = wasDue === null ? target >= 3 : target - wasDue > 2.2 && now.far === 0;
      if (isLeapt) Object.assign(now, { far: 3, given: 1, press: 0 });
      wasDue = target;

      if (now.far < 3) {
        const at = now.far % 1;
        const isBegun = at > 0;
        const ahead = target - now.far;
        if (now.rests > 0) now.rests -= dt;
        const wants = now.rests > 0 || (ahead <= 0 && !isBegun) ? 0 : Math.max(SLOWEST, Math.min(FASTEST, ahead * PULL));
        now.pace += (wants - now.pace) * Math.min(1, dt * GIVES);
        // It sets down slowly and lifts in going
        const gone = now.pace * dt * (0.5 + 0.75 * ease(clamp(at * 4)));
        const end = Math.floor(now.far) + 1;
        if (gone > 0.00001) now.far += gone;
        if (now.far >= end - 0.0005) Object.assign(now, { far: end, pace: 0, rests: GOES_BACK });
        now.press += ((wants > 0 ? 1 : 0) - now.press) * Math.min(1, dt * 7);
      } else if (now.given < 1) {
        now.press *= 1 - Math.min(1, dt * 5);
        now.waited += dt;
        if (now.waited > BREATH) now.given = Math.min(1, now.given + dt / POINT_TAKES);
      }
      paint(time);
      tell(isLeapt);
      const isBusy = now.far < 3 ? now.far < target || now.far % 1 > 0 || now.press > 0.01 : now.given < 1;
      if (isBusy && isNear) go();
      else then = 0;
    }

    function go() {
      if (!frame && painter && isNear) frame = requestAnimationFrame(step);
    }
    /** Gone by above the screen, seen or not: when one comes back up it is whole. */
    function settleWherePassed() {
      if (!painter || now.given === 1 || room.current.getBoundingClientRect().bottom > 0) return;
      Object.assign(now, { far: 3, given: 1, press: 0 });
      paint(0);
      tell(true);
    }

    // Once the point is there nothing of it follows the page any more
    const onScroll = () => {
      if (now.given === 1) return;
      if (isNear) go();
      else settleWherePassed();
    };

    const near = new IntersectionObserver(([entry]) => {
      isNear = entry.isIntersecting;
      if (isNear) go();
      else settleWherePassed();
    }, { rootMargin: '20% 0px' });
    const size = new ResizeObserver(() => {
      if (!painter) return;
      painter.fit();
      paint(0);
    });
    const onLost = () => {
      painter = null;
      setDrawn(false);
      setState(ALL);
    };

    const sheet = canvas.current;
    sheet.addEventListener('webglcontextlost', onLost);
    window.addEventListener('scroll', onScroll, { passive: true });
    ashPainter(sheet, url).then((made) => {
      if (!isHere) return;
      if (!made) return setState(ALL);
      painter = made;
      setDrawn(true);
      paint(0);
      near.observe(room.current);
      size.observe(sheet);
    });
    return () => {
      isHere = false;
      cancelAnimationFrame(frame);
      near.disconnect();
      size.disconnect();
      sheet.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('scroll', onScroll);
    };
  }, [url, isReduced]);

  return { room, stage, canvas, isDrawn, ...state };
}
