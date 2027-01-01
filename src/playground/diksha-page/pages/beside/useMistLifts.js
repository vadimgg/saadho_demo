import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { LAYERS, mistAt, soft } from './mistWay.js';

/** How closely the mist follows the reader: about a second behind, so a wheel's notch is not seen in it. */
const FOLLOWS = 1.7;
/** So near where it is sent it is at rest (in remembrances). */
const NEAR = 0.002;
/** One step of more than this many screens is a leap: what one didn't see coming is as it is. */
const LEAP = 1;
/** A remembrance gives way to the next over this much of the screen's height: first the one goes, then the other comes. */
const GOES = 0.09;
const COMES = 0.09;
/** The sixth is said to have come as it stands this close under its place, in screens: it can be read by then. */
const CLOSE = 0.05;

/**
 * The eight remembrances, and the mist that lifts as one reads them.
 *
 * The words scroll as any words do. Each rests at its place for a little (CSS, sticky) and gives way to the next, by its light; going back up, they come back.
 * The mist follows the furthest one has read (mistWay.js), a little behind, and never closes again. That someone is beside the one who walks isn't tied to the scroll:
 * it begins as the sixth remembrance has come to its place (`isSeen`), and takes its own time (beside-walk.css).
 *
 * The page isn't measured while it is scrolled, only as sizes change.
 * sixth: which remembrance that is, from 0
 * Returns { parts, isSeen }: parts are the refs: words (the list), said[] (each remembrance's words), head, mist { far, mid, low, near }, walker
 */
export function useMistLifts(sixth) {
  const words = useRef(null);
  const said = useRef([]);
  const mist = useRef({});
  const walker = useRef(null);
  const isStill = useReducedMotion();
  const [isSeen, setSeen] = useState(false);
  const last = useRef({ goal: 1, read: 1 });

  useEffect(() => {
    let at = [];
    let screen = 0;
    let rest = 0;
    let frame = 0;
    let then = 0;
    let was = window.scrollY;
    const now = last.current;

    function draw() {
      const see = mistAt(now.read);
      LAYERS.forEach((name) => {
        mist.current[name].style.opacity = see[name].toFixed(3);
      });
      walker.current.style.setProperty('--beside-came', (isStill ? 1 : see.came).toFixed(4));
    }

    /** Which remembrance is being read, and how far over to the next; and how much of each is there to see */
    function readAt(y) {
      let read = 1;
      at.forEach(({ top, height, leaves }, i) => {
        // How far this one's words are under their place, and the next one's
        const mine = top - y - rest;
        const next = at[i + 1] ? mine + height : Infinity;
        const goes = soft((next - leaves) / (GOES * screen) + 1);
        const comes = i ? soft((at[i - 1].leaves - mine) / (COMES * screen) - 0.55) : 1;
        said.current[i].style.opacity = Math.min(goes, comes).toFixed(3);
        if (mine <= 0) read = i + 1 + Math.min(1, -mine / height);
        if (i === sixth && mine <= CLOSE * screen) setSeen(true);
      });
      return read;
    }

    function step(time) {
      const passed = Math.min(0.05, (time - then) / 1000);
      then = time;
      now.read += (now.goal - now.read) * (1 - Math.exp(-FOLLOWS * passed));
      if (now.goal - now.read < NEAR) now.read = now.goal;
      draw();
      frame = now.read < now.goal ? requestAnimationFrame(step) : 0;
    }

    function follow() {
      const y = window.scrollY;
      const isLeap = Math.abs(y - was) > screen * LEAP;
      was = y;
      const read = readAt(y);
      if (read <= now.goal) return;
      now.goal = read;
      if (isLeap) {
        now.read = read;
        draw();
      } else if (!frame) {
        then = performance.now();
        frame = requestAnimationFrame(step);
      }
    }

    function measure() {
      screen = window.innerHeight;
      rest = parseFloat(getComputedStyle(said.current[0]).top) || 0;
      at = [...words.current.children].map((item, i) => {
        const box = item.getBoundingClientRect();
        // It leaves its place as the next one is this far under it
        const leaves = said.current[i].offsetHeight + parseFloat(getComputedStyle(item).paddingBottom);
        return { top: box.top + window.scrollY, height: box.height, leaves };
      });
      was = window.scrollY;
      const read = readAt(was);
      // Opened further down: there it is as it is
      if (read > now.goal) Object.assign(now, { goal: read, read });
      draw();
    }

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(words.current);
    // Something over it on the page may take another height (a picture that has come)
    sizes.observe(document.body);
    window.addEventListener('scroll', follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', follow);
    };
  }, [isStill, sixth]);

  return { parts: { words, said, mist, walker }, isSeen };
}
