import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useMediaQuery } from '../../../lib/hooks.js';
import { afterTransitions } from '../../../lib/motion.js';
import { useStageDrag } from './useStageDrag.js';
import { useStageWheel } from './useStageWheel.js';

// The slivers either side of the centre: as many deep as there is room for, up to three (a
// laptop's; a phone has room for one), each narrower than the one inside it by this share, as
// the edges of the pages beyond an open one
const MAX_RANKS = 3;
const FALLOFF = 0.6;

// A sliver's widest, as a share of its height: always a tall, narrow window, so the centre
// stays the one photo seen whole even when it is a portrait on a wide screen (there the slivers
// fan out round it and the night shows past them)
const SLIVER_SHAPE = 0.35;

// Where the row runs on past the outermost sliver, its window carries on past the screen's edge
// by this share of what shows, so the edge cuts it (its rounded end out of sight)
const RUN_ON = 0.6;

// The motion that moves the row on: a window travelling, opening or closing, a sliver dimming
// away, the stage crossfading. Not the light, which goes on rising after the photo has landed
const MOVES = new Set(['translate', 'clip-path', 'opacity']);

// Let go, the stage goes on to the photo it was drawn toward if the hand drew it at least this
// share of the way there (a third: plainly meant, yet no long reach on a phone), or flicked it
// that way at least this fast (px a ms: a quick stroke, not a drift). Short of both, it settles
// back. A flick the other way sends it back however far it was drawn
const COMMIT = 0.33;
const FLICK = 0.3;
// The hand's speed is read over the last moments of its way (ms): long enough to steady the
// reading, short enough that a stroke which stopped before letting go reads as stopped
const SPEED_SPAN = 100;
// Drawn on past where it can go (the row's ends, or past the next photo, as a hold goes one
// photo at most), the stage gives a little, and less the further it's drawn: the iOS rubber
// band, (1 - 1 / (x * GIVE / d + 1)) * d over half the stage's width. Low, so it gives calmly
const GIVE = 0.55;

// What a hold writes on each window of the stage, in px, as a share of its light, and a light
// from -1 to 1 (window-stage.css adds them to the window's settled place)
const DRAWN = ['--drag-x', '--drag-win', '--drag-fade', '--drag-light'];

/**
 * Where every photo's window lies on the stage with photo `at` in the centre. The centre shows
 * its photo whole, as wide as the stage's height gives its shape (held to `widest`). Either side
 * of it, a gap away, the photos before and after it as slivers: each a narrow window onto the
 * middle of that photo at the same size, sharing the room to the stage's edge between them, as
 * many deep as there is room for (each at least `least` wide, none wider than SLIVER_SHAPE of
 * its height). Where they reach the edge, the outermost runs on past it, cut by it, if the row
 * goes on, and stops short of it, so the end shows, if the row ends there. The rest lie unseen
 * just past the edges, on their side, ready to come in. Each sliver further out stands further
 * from the lamp: the second at `far` of the light, the third at its square.
 *
 * shapes: each photo's width over its height
 * size:   the stage's measure in px: { width, height, widest, gap, least, far } (useWindow)
 * Returns { ranks, places }: how many slivers deep each side is, and one place per photo:
 *   { i, rank, x, w, win, fade, hidden }: rank 0 the centre, 1… a sliver that far out; x the
 *   window's middle from the stage's; w the photo's width; win the window's (all in px); fade
 *   how much of it shows (0 out of sight)
 */
export function placeWindows(shapes, at, { width, height, widest, gap, least, far = 1 }) {
  const half = width / 2;
  const wide = (i) => Math.min(height * shapes[i], widest);
  const w0 = wide(at);
  const room = half - w0 / 2 - gap;
  let spans = [];
  for (let n = MAX_RANKS; n > 0 && !spans.length; n--) {
    const first = Math.min((room - (n - 1) * gap) / ((1 - FALLOFF ** n) / (1 - FALLOFF)), height * SLIVER_SHAPE);
    if (first * FALLOFF ** (n - 1) >= least) spans = Array.from({ length: n }, (_, j) => first * FALLOFF ** j);
  }
  const ranks = spans.length;
  const starts = [];
  const reach = spans.reduce((from, span) => (starts.push(from), from + span + gap), w0 / 2 + gap) - gap;
  // Whether the slivers reach the stage's edge, or (held narrow) stop with the night beyond them
  const toEdge = ranks > 0 && reach >= half - 1;
  // Past the edge and the outermost window's end, so what comes in never crosses what is going
  const beyond = Math.max(half, reach) + (toEdge ? spans[ranks - 1] * RUN_ON : 0) + gap;
  const places = shapes.map((_, i) => {
    const w = wide(i);
    const k = i - at;
    const side = Math.sign(k);
    const rank = Math.abs(k);
    if (rank === 0) return { i, rank, x: 0, w, win: w, fade: 1 };
    if (rank > ranks) return { i, rank, hidden: true, x: side * (beyond + least / 2), w, win: least, fade: 0 };
    const span = spans[rank - 1];
    const runsOn = i + side >= 0 && i + side < shapes.length;
    const want = rank < ranks || !toEdge ? span : runsOn ? span * (1 + RUN_ON) : span - gap;
    // Never wider than its photo: a window, not a zoom
    const win = Math.max(0, Math.min(want, w));
    return { i, rank, x: side * (starts[rank - 1] + win / 2), w, win, fade: far ** (rank - 1) };
  });
  return { ranks, places };
}

/** The stage's measure from its CSS (window-stage.css registers the lengths, so they read in px). */
function measure(stage) {
  const css = getComputedStyle(stage);
  const num = (name) => parseFloat(css.getPropertyValue(name)) || 0;
  return {
    width: stage.clientWidth,
    height: num('--window-h'),
    widest: num('--window-max'),
    gap: num('--window-gap'),
    least: num('--window-least'),
    far: num('--window-far'),
  };
}

const same = (a, b) => a && Object.keys(b).every((k) => Math.abs(a[k] - b[k]) < 0.5);

/**
 * Where a hold stands, `pos` px drawn toward the later photos (negative: the earlier), with
 * `next` and `back` px to go to reach the photo after and before (0 where the row ends there):
 * `k` (0–1) of the way to the photo `way` (1 or -1) from the centre, and `over` px drawn past it
 */
function lean(pos, { next, back }) {
  const way = Math.sign(pos);
  const step = way > 0 ? next : back;
  const k = step ? Math.min(Math.abs(pos) / step, 1) : 0;
  return { way, k, step, over: pos - way * k * step };
}

/** How far the stage gives, drawn `over` px past where it can go: less and less, never `d`. */
const give = (over, d) => Math.sign(over) * (1 - 1 / ((Math.abs(over) * GIVE) / d + 1)) * d;

/**
 * The opening windows (WindowStage): which photo is in the centre, the reader's ways of moving
 * on, and where every window lies. It never moves by itself.
 *
 * The stage is drawn as layers: usually one, whose windows travel, open and close in place as
 * the reader steps (CSS transitions on each window, while the stage is marked moving). Where
 * the photo moved to isn't on the stage yet (a jump: Home, End), and on every move under reduced
 * motion, the stage crossfades instead: a new layer comes up in the next state over the old,
 * which fades away and is dropped once it has.
 *
 * A hand can hold the stage: a finger (or pen) drawn across it (useStageDrag), or two fingers
 * swiping sideways on a trackpad (useStageWheel). Held, it follows the hand: drawn a share of
 * the way toward the photo either side, every window stands that share of the way from its
 * place now to its place with that photo in the centre, its window that much opened or closed,
 * that much dimmer or brighter; the photo coming in lifts toward its light and the centre dims.
 * It goes one photo at most: drawn further, or past the row's end, it only gives a little (a
 * rubber band). React keeps each window's settled place; a hold writes only how far the hand
 * has drawn it from there, on the windows, a frame at a time, with their transitions off. Let
 * go, it goes on to that photo if drawn a third of the way or flicked toward it, and settles
 * back if not: the same transitions, from where the hand left it, easing out over the way it
 * has left (window-stage.css). Each hold goes one photo at most; a hold taken while the stage
 * is still moving catches it where it is. Under reduced motion nothing follows the hand: a
 * swipe steps once, which crossfades as every move does there.
 *
 * stageRef: the stage; its CSS gives its size and the windows' measures (measured, and again
 *           whenever it changes size)
 * shapes:   each photo's width over its height
 * Returns {
 *   at:       the photo in the centre (moved to at once; the motion follows)
 *   moving:   whether the stage is still moving there, so a caption may wait
 *   dragging: whether a hand holds the stage (a finger, or a trackpad's swipe), so a caption may
 *             wait as it would for `moving`: take `moving || dragging` as moving. Letting go,
 *             it is false and `moving` true, at once, until the stage settles
 *   moved:    whether the reader has once moved the stage or taken hold of it (it stays so):
 *             until then a stage reached unseen, and what stands under it, are shown as they are
 *   told:     the photo the reader last moved to, once the stage has settled there (null until
 *             they move; a hold that settles back tells nothing), for a polite live region
 *             (GalleryStatus)
 *   dir:      which way the last move went (1 on, -1 back, 0 before any), so a caption may come
 *             from the side its photo came from; set as each move begins, a hand's as it lets go
 *   release:  after a hand lets the stage go, the share of the way it has left to go (0–1),
 *             which paces the rest of its move; null after a step (WindowStage)
 *   layers:   [{ key, at, leaving, fresh, places }], the live one last; `places` from
 *             placeWindows (null until the stage is measured)
 *   fetched(i): whether photo i is fetched: one that has had a window on the stage, or is about
 *             to as a hand draws it in, so twenty cost what is in sight, and a photo going away
 *             keeps its picture as it goes
 *   step(dir), goTo(i): move on, back, or to photo i (held within the row; quick presses add up;
 *             not while a hand holds the stage)
 *   tap(i):   goTo for a sliver tapped, unless that touch was a drag
 *   stageProps: for the stage: ←/→ and Home/End once it has focus. (The hand's hold is the
 *             stage's own listeners; its CSS leaves the page's own scroll down and its zoom to
 *             the browser with touch-action: pan-y pinch-zoom)
 * }
 */
export function useWindow(stageRef, shapes) {
  const count = shapes.length;
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [size, setSize] = useState(null);
  const [layers, setLayers] = useState([{ key: 0, at: 0 }]);
  const [moving, setMoving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [release, setRelease] = useState(null);
  // Counts the moves begun, so a move begun while another is under way (or a hold let go as one
  // ends) waits for its own motion
  const [moves, setMoves] = useState(0);
  const [told, setTold] = useState(null);
  // Which way the last move went: 1 on to a later photo, -1 back to an earlier (0 before any)
  const [dir, setDir] = useState(0);
  const last = Math.max(count - 1, 0);
  const at = Math.min(layers[layers.length - 1].at, last);
  // Where the reader is going: the live layer's photo, ahead of a render, so quick presses add up
  const target = useRef(at);
  target.current = Math.min(target.current, last);
  // Whether the stage has gone to another photo since it last rested, so a hold that settles
  // back tells the reader nothing
  const went = useRef(false);
  // While a hand holds the stage: { from, pos, frame, trail }, how far it has drawn it (px)
  const held = useRef(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      const next = measure(stage);
      setSize((had) => (same(had, next) ? had : next));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [stageRef]);

  const place = useCallback((i) => (size ? placeWindows(shapes, Math.min(i, last), size) : null), [shapes, size, last]);

  const goTo = useCallback(
    (i) => {
      const to = Math.min(Math.max(i, 0), last);
      const from = target.current;
      if (to === from || held.current) return;
      target.current = to;
      went.current = true;
      setDir(Math.sign(to - from));
      // Travel where the photo is in sight on the stage; otherwise (or under reduced motion) the
      // stage crossfades into its next state
      const travel = !reduced && Math.abs(to - from) <= (place(from)?.ranks ?? 0);
      setLayers((had) => {
        const live = had[had.length - 1];
        if (travel) return [...had.slice(0, -1), { ...live, at: to }];
        return [...had.map((l) => ({ ...l, leaving: true })), { key: live.key + 1, at: to, fresh: true }];
      });
      setRelease(null);
      setMoving(true);
      setMoves((n) => n + 1);
    },
    [last, reduced, place],
  );

  const step = useCallback((dir) => goTo(target.current + dir), [goTo]);

  // What the hand's hold reads as it goes, fresh each render (it is made once)
  const now = useRef(null);
  now.current = { place, last, reduced, size, step };

  // The hand's hold on the stage, for useStageDrag and useStageWheel: grab() (false where it
  // can't follow: reduced motion, or not yet measured; then a swipe steps), pull(px, t) as the
  // hand goes (px toward the later photos, from where it took hold), letGo(t) and drop() (let
  // go, and settle back whatever the hand did: a pinch, or the browser taking the touch over),
  // step(dir)
  const hold = useMemo(() => {
    // How far the centre travels to the place of the photo after it, and before (0 at an end)
    const reach = (at) => {
      const { place, last } = now.current;
      return {
        next: at < last ? -place(at + 1).places[at].x : 0,
        back: at > 0 ? place(at - 1).places[at].x : 0,
      };
    };
    // The live layer's windows, in the photos' order (WindowStage draws the live layer last)
    const windows = () => stageRef.current?.lastElementChild?.children ?? [];

    // Each window drawn that share of the way to its place with the next photo in the centre,
    // and everything given a little past where the stage can go
    const draw = () => {
      const h = held.current;
      if (!h) return;
      h.frame = 0;
      const { place, size } = now.current;
      const at = target.current;
      const here = place(at)?.places;
      if (!here) return;
      const { way, k, over } = lean(h.pos, reach(at));
      const there = k ? place(at + way).places : here;
      const shift = -give(over, size.width / 2);
      const panes = windows();
      here.forEach((a, i) => {
        const b = there[i];
        const light = a.rank === 0 ? -k : b.rank === 0 ? k : 0;
        const drawn = [`${(b.x - a.x) * k + shift}px`, `${(b.win - a.win) * k}px`, (b.fade - a.fade) * k, light];
        DRAWN.forEach((name, j) => panes[i]?.style.setProperty(name, drawn[j]));
      });
    };
    const clear = () => {
      for (const pane of windows()) for (const name of DRAWN) pane.style.removeProperty(name);
    };

    const grab = () => {
      const stage = stageRef.current;
      const { place, reduced } = now.current;
      if (reduced || held.current || !stage || !place(target.current)) return false;
      // Caught still moving, it is held where it is: its centre's middle from the stage's
      const at = target.current;
      const { next, back } = reach(at);
      const centre = windows()[at];
      let pos = 0;
      if (centre) {
        const s = stage.getBoundingClientRect();
        const c = centre.getBoundingClientRect();
        pos = s.left + s.width / 2 - (c.left + c.width / 2);
      }
      pos = Math.min(Math.max(pos, -back), next);
      held.current = { from: pos, pos, frame: 0, trail: [] };
      flushSync(() => {
        setDragging(true);
        setRelease(null);
      });
      draw();
      return true;
    };

    const pull = (travel, t) => {
      const h = held.current;
      if (!h) return;
      h.pos = h.from + travel;
      h.trail.push({ t, pos: h.pos });
      while (h.trail.length > 2 && h.trail[0].t < t - SPEED_SPAN) h.trail.shift();
      if (!h.frame) h.frame = requestAnimationFrame(draw);
    };

    const letGo = (t = performance.now(), back = false) => {
      const h = held.current;
      if (!h) return;
      cancelAnimationFrame(h.frame);
      held.current = null;
      const at = target.current;
      const { size } = now.current;
      const { way, k, step, over } = lean(h.pos, reach(at));
      const trail = h.trail.filter((s) => s.t >= t - SPEED_SPAN);
      const speed = trail.length > 1 ? (trail.at(-1).pos - trail[0].pos) / Math.max(trail.at(-1).t - trail[0].t, 1) : 0;
      const on = !back && k > 0 && (Math.abs(speed) >= FLICK ? Math.sign(speed) === way : k >= COMMIT);
      // The way it has left, as a share of a step, which paces the rest of its move
      const shown = way * k * step + give(over, size.width / 2);
      const left = Math.min(Math.abs((on ? way * step : 0) - shown) / (step || size.width / 2), 1);
      if (on) {
        target.current = at + way;
        went.current = true;
      }
      // The windows lose what the hand drew as React gives them their new places, in one change,
      // so each transitions from where the hand left it
      clear();
      flushSync(() => {
        setDragging(false);
        setRelease(left);
        if (on) {
          setDir(way);
          setLayers((had) => [...had.slice(0, -1), { ...had[had.length - 1], at: at + way }]);
        }
        setMoving(true);
        setMoves((n) => n + 1);
      });
    };

    return {
      grab,
      pull,
      letGo,
      drop: () => letGo(undefined, true),
      step: (dir) => now.current.step(dir),
    };
  }, [stageRef]);

  // A hold let go as the stage unmounts leaves no frame waiting
  useEffect(() => () => cancelAnimationFrame(held.current?.frame), []);

  const swiped = useStageDrag(stageRef, hold, count > 1);
  useStageWheel(stageRef, hold, count > 1);

  // At rest once every move under way has finished (a later move restarts the wait): the reader
  // is told where they are, if they went somewhere, and layers faded away are dropped
  useEffect(() => {
    const stage = stageRef.current;
    if (!moving || !stage) return;
    let live = true;
    afterTransitions(stage, (t) => MOVES.has(t.transitionProperty)).then(() => {
      if (!live) return;
      setMoving(false);
      if (went.current) {
        went.current = false;
        setTold(target.current);
      }
      setLayers((had) => (had.length > 1 ? had.slice(-1) : had));
    });
    return () => {
      live = false;
    };
  }, [moving, moves, stageRef]);

  const placed = layers.map((l) => ({ ...l, places: place(l.at)?.places ?? null }));

  // Fetched: every photo that has had a window in sight, and, while a hand holds the stage,
  // every one it could draw into sight. Added to as the stage is drawn (a set that only grows,
  // so drawing twice changes nothing)
  const fetchedRef = useRef(new Set());
  const near = dragging ? [at - 1, at + 1].filter((i) => i >= 0 && i <= last).map((i) => ({ places: place(i)?.places })) : [];
  for (const l of [...placed, ...near]) for (const p of l.places ?? []) if (!p.hidden) fetchedRef.current.add(p.i);
  const fetched = useCallback((i) => fetchedRef.current.has(i), []);

  const onKeyDown = useCallback(
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const to = { ArrowLeft: target.current - 1, ArrowRight: target.current + 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      goTo(to);
    },
    [goTo, last],
  );

  const tap = useCallback((i) => !swiped.current && goTo(i), [goTo, swiped]);

  // Once the reader has moved the stage, or taken hold of it, it is no longer as they reached it
  const [moved, setMoved] = useState(false);
  if (!moved && (moving || dragging || told !== null)) setMoved(true);

  return {
    at,
    moving,
    dragging,
    moved,
    told,
    dir,
    release,
    layers: placed,
    fetched,
    step,
    goTo,
    tap,
    stageProps: { onKeyDown },
  };
}
