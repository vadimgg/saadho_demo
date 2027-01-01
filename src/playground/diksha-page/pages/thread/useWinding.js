import { useEffect, useRef } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { TREE, treeAt, windingsOf } from './windings.js';
import { makeTwine } from './twine.js';

/** How closely the thread follows the reader: it sets out softly and comes to rest softly. */
const PULL = 3.2;
/** …and never goes faster, px of thread a second: about three times round the tree. Who hurries on sees it still being wound. */
const FASTEST = 3000;
/** Unless it is more than so many pieces behind, nearly a winding: then it makes haste, for the reader is at the next step already. */
const BEHIND = 2800;
/** The end that is being laid stands off the bark and comes to lie, over so much of it, px; and so high it stands at its tip. */
const ALIVE = 300;
const STANDS = 13;
/** A winding begins as its step comes up to here, and is round as it has come to there, in parts of the screen from its top. */
const BEGINS = 0.92;
const ROUND = 0.5;
/** …and of the way from step to step it takes no more than so much, so that there is some left to come down in. */
const MOST = 0.68;
/** How long the end is that hangs down after the last step, in breadths of the thread. */
const HANGS = 7.5;
/** What hangs swings once it is let go: how far (radians), how long one swing takes (s) and how soon it is still. */
const SWINGS = { far: 0.11, takes: 2.6, calms: 0.75 };
/** Without movement: how long a winding takes to come up, ms. */
const COMES_UP = 900;

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/** Where a value lies between knots [[x, y], …], and beyond them their ends. */
function between(knots, x) {
  const i = knots.findIndex(([at]) => at > x);
  if (i === 0) return knots[0][1];
  if (i < 0) return knots.at(-1)[1];
  const [[x0, y0], [x1, y1]] = [knots[i - 1], knots[i]];
  return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
}

/**
 * Winds the thread round the tree as one scrolls down: once round for each crossing, at each step, then down to the next. What is laid stays; the page
 * scrolled up again, nothing is undone. What one didn't see being wound (a leap, the page opened further down) is wound.
 *
 * Returns the refs of what is measured and drawn: { tree, laid, alive, steps }. `laid` is the canvas the thread lies on, as large as the tree; `alive` a
 * smaller one that goes along with the end that is still moving.
 * Reduced motion: each winding comes up by its light as its step is reached.
 */
export function useWinding() {
  const tree = useRef(null);
  const laid = useRef(null);
  const alive = useRef(null);
  const steps = useRef([]);
  const isStill = useReducedMotion();
  // How far it is, in marks (each winding has two, its beginning and its end; the last is the loose end): kept when the page is measured anew
  const done = useRef(0);

  useEffect(() => {
    const root = tree.current;
    const ground = laid.current.getContext('2d');
    const moving = alive.current.getContext('2d');
    let way = null;
    let twine = null;
    let knots = [];
    let marks = [];
    let top = 0;
    let tall = 0;
    let far = 0;
    let pace = 0;
    let fixed = 0;      // pieces that lie for good
    let hung = 0;       // when it was let go
    let frame = 0;
    let then = 0;
    let was = window.scrollY;
    let isGone = false;
    let sharp = 1;

    const pieceAt = (lift = () => 0, sway = 0) => (i) => way.piece(i, lift(i), sway);
    const sent = () => between(knots, window.scrollY);

    /** All that lies still, up to piece `to`. */
    function lie(to) {
      if (to <= fixed) return;
      twine.lay(ground, pieceAt(), fixed, to);
      fixed = to;
    }

    function drawAlive(now) {
      const tip = Math.floor(far);
      const canvas = alive.current;
      moving.setTransform(1, 0, 0, 1, 0, 0);
      moving.clearRect(0, 0, canvas.width, canvas.height);
      if (fixed >= way.count || tip < 2) return false;
      const isHanging = tip > way.loose;
      // At its very end it comes to lie, but for what hangs
      const length = ALIVE / 2;
      const sway = hung ? SWINGS.far * Math.sin(((now - hung) / 1000 / SWINGS.takes) * Math.PI * 2) * Math.exp(-((now - hung) / 1000) * SWINGS.calms) : 0;
      const lift = (i) => (i >= way.loose ? 0 : STANDS * (twine.breadth / 24) * clamp(1 - (tip - i) / length) ** 2 * (isHanging ? 0 : 1));
      const from = Math.max(fixed, 0);
      const draw = pieceAt(lift, sway);
      const at = draw(Math.max(from, tip - 1));
      const first = draw(from);
      const y = Math.round(Math.min(at.y, first.y) - 60);
      canvas.style.transform = `translate3d(0, ${y}px, 0)`;
      moving.setTransform(sharp, 0, 0, sharp, 0, -y * sharp);
      twine.lay(moving, draw, from, tip);
      twine.fray(moving, at);
      return Boolean(hung) && now - hung < 7000;
    }

    /** How far down the way one sees it is above the screen: that far it is wound, however fast one went by. */
    function passed() {
      const above = window.scrollY - top;
      let least = 0;
      way.spans.forEach(([, end], k) => {
        if (steps.current[k].middle + twine.breadth * 3 < above) least = end;
      });
      return tall < above ? way.count : least;
    }

    function draw(now) {
      const keeps = far >= way.loose ? way.loose : Math.floor(far) - ALIVE / 2;
      lie(Math.min(keeps, way.loose));
      if (far >= way.count && !hung) hung = now;
      const swings = drawAlive(now);
      if (hung && !swings && fixed < way.count) {
        lie(way.count);
        twine.fray(ground, way.piece(way.count - 1));
        drawAlive(now);
      }
      done.current = Math.max(done.current, markOf(far));
      return swings;
    }

    const markOf = (piece) => between(marks.map((at, i) => [at, i]), piece);

    function step(now) {
      const passedTime = Math.min(0.04, (now - then) / 1000);
      then = now;
      const to = Math.max(far, sent());
      const most = (FASTEST / 2) * Math.max(1, (to - far) / BEHIND);
      pace = clamp(pace + (PULL * PULL * (to - far) - 2 * PULL * pace) * passedTime, 0, most);
      far = Math.max(far, passed(), Math.min(to, far + pace * passedTime));
      if (to - far < 0.5) {
        far = to;
        pace = 0;
      }
      const swings = draw(now);
      frame = far < to || swings ? requestAnimationFrame(step) : 0;
    }

    function goOn() {
      if (frame || (sent() <= far && passed() <= far)) return;
      then = performance.now();
      frame = requestAnimationFrame(step);
    }

    /** All that is wound by now, at once. */
    function put() {
      far = Math.max(far, sent());
      pace = 0;
      if (far >= way.count) hung = -Infinity;
      draw(performance.now());
    }

    /** Without movement: the winding whose step is reached, with what leads to it, comes up by its light. */
    let risen = 0;
    function rise() {
      if (frame || risen === way.spans.length || sent() <= way.spans[risen][0] + 40) return;
      const to = risen === way.spans.length - 1 ? way.count : way.spans[risen][1];
      const copy = () => {
        const canvas = document.createElement('canvas');
        canvas.width = laid.current.width;
        canvas.height = laid.current.height;
        return [canvas, canvas.getContext('2d')];
      };
      const [before, kept] = copy();
      kept.drawImage(laid.current, 0, 0);
      const [after, drawn] = copy();
      drawn.setTransform(sharp, 0, 0, sharp, 0, 0);
      twine.lay(drawn, pieceAt(), fixed, to);
      if (to === way.count) twine.fray(drawn, way.piece(to - 1));
      const begun = performance.now();
      const up = (now) => {
        const much = clamp((now - begun) / COMES_UP);
        ground.save();
        ground.setTransform(1, 0, 0, 1, 0, 0);
        ground.clearRect(0, 0, before.width, before.height);
        ground.drawImage(before, 0, 0);
        ground.globalAlpha = much;
        ground.drawImage(after, 0, 0);
        ground.restore();
        frame = much < 1 ? requestAnimationFrame(up) : 0;
        if (frame) return;
        risen += 1;
        far = to;
        fixed = to;
        done.current = markOf(to);
        rise();
      };
      frame = requestAnimationFrame(up);
    }

    function onScroll() {
      const y = window.scrollY;
      const isLeap = Math.abs(y - was) > window.innerHeight;
      was = y;
      if (!way) return;
      if (isStill) rise();
      else if (isLeap && !frame) put();
      else goOn();
    }

    async function measure() {
      const box = root.getBoundingClientRect();
      const wide = root.offsetWidth;
      if (!wide) return;
      const scale = wide / TREE.width;
      const [breadth, letsGo] = ['--thread-breadth', '--thread-lets-go'].map((name) => parseFloat(getComputedStyle(root).getPropertyValue(name)));
      if (twine?.breadth !== breadth) twine = await makeTwine(breadth);
      if (isGone) return;
      cancelAnimationFrame(frame);
      frame = 0;
      top = box.top + window.scrollY;
      tall = root.offsetHeight;
      const middles = steps.current.map((el) => {
        const { top: t, height } = el.getBoundingClientRect();
        el.middle = t + height / 2 - box.top;
        return el.middle;
      });
      way = windingsOf({ steps: middles, breadth, trunk: treeAt(scale, (tall / scale - TREE.foot) % TREE.tall), hangs: HANGS * breadth, letsGo });
      marks = [...way.spans.flat(), way.count];
      const screen = window.innerHeight;
      knots = way.spans.flatMap(([begins, ends], k) => {
        const at = top + middles[k];
        const next = middles[k + 1] - middles[k] || Infinity;
        const first = at - screen * BEGINS;
        return [[first, begins], [first + Math.min(screen * (BEGINS - ROUND), next * MOST), ends]];
      });
      knots.push([knots.at(-1)[0] + screen * 0.07, way.count]);
      sharp = Math.min(2, window.devicePixelRatio || 1);
      for (const [el, high] of [[laid.current, tall], [alive.current, alive.current.offsetHeight]]) {
        el.width = Math.round(wide * sharp);
        el.height = Math.round(high * sharp);
      }
      ground.setTransform(sharp, 0, 0, sharp, 0, 0);
      fixed = 0;
      far = between(marks.map((n, i) => [i, n]), done.current);
      if (done.current <= 0) far = 0;
      if (isStill) {
        risen = way.spans.filter(([, ends]) => far >= ends - 1).length;
        far = risen ? (risen === way.spans.length ? way.count : way.spans[risen - 1][1]) : 0;
        lie(far);
        rise();
        return;
      }
      // Found part way down, it is wound so far
      if (!measure.again && window.scrollY > 0) put();
      else draw(performance.now());
      measure.again = true;
      goOn();
    }

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(root);
    // Something over it on the page may take another height (a picture that has come)
    sizes.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [isStill]);

  return { tree, laid, alive, steps };
}
