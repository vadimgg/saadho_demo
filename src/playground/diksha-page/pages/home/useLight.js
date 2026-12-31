import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { drawn } from '#lib/motion.js';
import { farAt, farOf, lightAt, wayOf } from './lightsWay.js';

/** How closely the light follows the reader: it sets out softly and comes to rest softly, about a second behind. */
const PULL = 3.4;
/** …and never faster than this, px a second: one who hurries on sees the lamps lit one after another, not all at once. */
const FASTEST = 880;
/** In a lamp it stays until the flame has caught, ms; and less, where the reader is far ahead (px). */
const STAYS = 950;
const STAYS_LESS = 260;
const AHEAD = 700;
/** So near a lamp it has come to it, px; and so near where it is sent it is at rest. */
const COMES = 4;
const NEAR = 0.4;

/**
 * Takes one light down the night, once, as one scrolls: from lamp to lamp down the thread, and through the valley's air into the hall (lightsWay.js).
 * It follows the reader, a little behind, and never goes back. What one didn't see coming (a leap, the page opened further down) is simply there.
 *
 * The page isn't measured while it is scrolled: where things stand is measured when their size changes, and then the light goes by how far the page is
 * scrolled. React hears of it only as a lamp is reached.
 *
 * lamps, embers: how many of each hang on the thread, the lamps first
 * Returns { parts, reached, mark }
 *   parts    the refs of what is measured and moved: night, marks[], threads[], light, words, hall
 *   reached  how many of the marks have the light, then the words, and last the hall
 *   mark     what to write as the night's data-arrived (styles/base.css)
 */
export function useLight(lamps, embers) {
  const night = useRef(null);
  const marks = useRef([]);
  const threads = useRef([]);
  const light = useRef(null);
  const words = useRef(null);
  const hall = useRef(null);
  const isStill = useReducedMotion();
  const [state, setState] = useState({ reached: 0, isLeapt: false });
  // Kept for as long as the page is open: it is measured anew, but never set back
  const last = useRef({ seen: 0, reached: 0 });

  useEffect(() => {
    const root = night.current;
    const count = lamps + embers;
    let way = null;
    let spans = [];
    let far = 0;
    let pace = 0;
    let frame = 0;
    let then = 0;
    // Where it stays in a lamp just now, and until when
    let stays = { at: Infinity, until: 0 };
    let was = window.scrollY;

    function draw() {
      const { x, y, much, size } = lightAt(way.points, far);
      light.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${size.toFixed(3)})`;
      light.current.style.opacity = much.toFixed(3);
      spans.forEach(({ from, to }, i) => {
        const left = 1 - Math.min(1, Math.max(0, (far - from) / (to - from)));
        threads.current[i].style.setProperty('--home-left', left.toFixed(4));
      });
    }

    function tell(isLeapt) {
      let { reached } = last.current;
      while (reached < way.stations.length && far >= way.stations[reached] - COMES) reached += 1;
      if (reached === last.current.reached) return;
      last.current.reached = reached;
      setState({ reached, isLeapt });
      if (reached <= lamps) stays = { at: way.rests[reached - 1], until: performance.now() + (sent() - far > AHEAD ? STAYS_LESS : STAYS) };
      if (isLeapt) drawn().then(() => setState((now) => ({ ...now, isLeapt: false })));
    }

    /** Where it is sent, and that at once */
    const sent = () => farAt(way.points, last.current.seen);
    function put(isLeapt) {
      far = Math.max(far, sent());
      pace = 0;
      draw();
      tell(isLeapt);
    }

    function step(now) {
      const passed = Math.min(0.04, (now - then) / 1000);
      then = now;
      const to = sent();
      pace = Math.min(FASTEST, pace + (PULL * PULL * (to - far) - 2 * PULL * pace) * passed);
      const next = Math.min(to, far + Math.max(0, pace) * passed);
      const most = now < stays.until ? stays.at : Infinity;
      if (next > most) pace = 0;
      far = Math.max(far, Math.min(next, most));
      // It doesn't stay behind above the screen
      const above = farOf(way.points, window.scrollY - way.top);
      far = Math.max(far, Math.min(above, to));
      if (to - far < NEAR) {
        far = to;
        pace = 0;
      }
      draw();
      tell(false);
      frame = far < to ? requestAnimationFrame(step) : 0;
    }

    function onScroll() {
      const y = window.scrollY;
      const isLeap = Math.abs(y - was) > window.innerHeight;
      was = y;
      if (!way || y <= last.current.seen) return;
      last.current.seen = y;
      if (isStill || isLeap) return put(isLeap);
      goOn();
      return undefined;
    }

    function goOn() {
      if (frame || sent() <= far) return;
      then = performance.now();
      frame = requestAnimationFrame(step);
    }

    function measure() {
      const at = root.getBoundingClientRect();
      const boxOf = (el) => {
        const { left, right, top, bottom } = el.getBoundingClientRect();
        return { left: left - at.left, right: right - at.left, top: top - at.top, foot: bottom - at.top };
      };
      const read = (name, el = root) => parseFloat(getComputedStyle(el).getPropertyValue(name));
      const boxes = marks.current.slice(0, count).map((el, i) => {
        const { left, right, top, foot } = boxOf(el);
        const isLamp = i < lamps;
        return { x: (left + right) / 2, top, foot, fire: top + (foot - top) * (isLamp ? read('--home-fire') : 0.5), isLamp };
      });
      const { x } = boxes[0];
      const [clear, begins, ends] = ['--home-clear', '--home-begins', '--home-ends'].map((name) => read(name));
      const lines = boxes.map(({ top }, i) => ({ from: i ? boxes[i - 1].foot + clear : top - begins, to: top - clear }));
      lines.push({ from: boxes.at(-1).foot + clear, to: boxes.at(-1).foot + ends });
      lines.forEach(({ from, to }, i) => {
        Object.assign(threads.current[i].style, { left: `${x}px`, top: `${from}px`, height: `${Math.max(0, to - from)}px` });
      });
      const flame = boxOf(hall.current);
      const top = at.top + window.scrollY;
      const before = way;
      way = {
        top,
        ...wayOf({ x, marks: boxes, threads: lines, words: boxOf(words.current), hall: { x: flame.left, y: flame.top }, width: at.width, top, screen: window.innerHeight }),
      };
      spans = lines.map(({ from, to }) => ({ from: farOf(way.points, from), to: farOf(way.points, to) }));
      if (!before) return put(true);
      // Measured anew, it is as far as it was between the last mark it came to and the next, and goes on from there
      const { reached } = last.current;
      const partOf = ({ stations }) => [stations[reached - 1] ?? 0, stations[reached] ?? stations.at(-1)];
      const [a, b] = partOf(before);
      const [c, d] = partOf(way);
      far = b > a ? c + ((far - a) / (b - a)) * (d - c) : d;
      stays.until = 0;
      draw();
      if (isStill) put(false);
      else goOn();
      return undefined;
    }

    last.current.seen = Math.max(last.current.seen, window.scrollY);
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(root);
    // Something over it on the page may take another height (a picture that has come)
    sizes.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [lamps, embers, isStill]);

  return { parts: { night, marks, threads, light, words, hall }, reached: state.reached, mark: state.isLeapt ? 'still' : undefined };
}
