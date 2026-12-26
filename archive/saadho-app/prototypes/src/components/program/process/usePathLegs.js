import { useLayoutEffect, useState } from 'react';

const px = (n) => Math.round(n * 2) / 2;
// Where a stroke lies, finer than a pixel, so the pieces of a thread meet where they should
const fine = (n) => Math.round(n * 100) / 100;

/**
 * Each leg of a path between points, measured, so the stroke from one point to the next is laid
 * at its length and angle whatever the layout puts between them: a step's words on a phone, a
 * column of them on a laptop, a waypoint swaying aside or lifted onto a hill. A leg is how far
 * its point lies across (`run`) and down (`rise`, negative going up) from the point before,
 * centre to centre, and how much room the marker at each end takes (`from`, `to`: half its
 * larger side; a bend in the way has none), so the stroke stops short of both. A point the
 * layout hides (display: none) is passed over, the leg running from the one before it. Measured
 * again whenever the list or a step changes size (a resize, the fonts arriving, the switch
 * between a column and a row).
 *
 * listRef:   the list.
 * pointsRef: a ref holding the points' elements in the order the way goes, gaps allowed (each
 *            sized to its marker, and never scaled or moved by motion, so its box is where its
 *            marker stands).
 * size:      how many places pointsRef has, so a change of content is measured afresh.
 * Returns the leg into each point by its place (null where the way starts), or [] until measured.
 */
export function usePathLegs(listRef, pointsRef, size) {
  const [legs, setLegs] = useState([]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !('ResizeObserver' in window)) return;
    const measure = () => {
      let before = null;
      const next = Array.from({ length: size }, (_, k) => {
        const el = pointsRef.current[k];
        if (!el || !el.getClientRects().length) return null;
        const r = el.getBoundingClientRect();
        const spot = { x: r.left + r.width / 2, y: r.top + r.height / 2, half: Math.max(r.width, r.height) / 2 };
        const leg = before && { run: px(spot.x - before.x), rise: px(spot.y - before.y), from: px(before.half), to: px(spot.half) };
        before = spot;
        return leg;
      });
      setLegs((was) => (sameLegs(was, next) ? was : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    for (const item of list.children) ro.observe(item);
    return () => ro.disconnect();
  }, [listRef, pointsRef, size]);
  return legs;
}

function sameLegs(a, b) {
  return (
    a.length === b.length &&
    a.every((l, i) => l === b[i] || (l && b[i] && l.run === b[i].run && l.rise === b[i].rise && l.from === b[i].from && l.to === b[i].to))
  );
}

// How far a leg bows to one side at its middle, against its length, and at most (px): enough
// that the way follows the lie of the ground rather than a ruler
const BOW = 0.06;
const BOW_MOST = 18;
// About how long one stroke of the way is (px): near the brush rule's own length, so each keeps
// its taper and a long leg reads as a few strokes laid end to end, as a trail is marked on a map
const STROKE = 100;
const STROKES_MOST = 6;
// A thread is one stroke along the whole leg, laid in pieces about this long (px) so it follows
// the curve without a corner showing
const PIECE = 28;
const PIECES_MOST = 24;

/**
 * The strokes a leg is drawn in, laid end to end along a gentle curve that bows a little to
 * one `side` (1 or -1: to the right or the left of the way), as a path follows the ground:
 * each { x, y, length, angle, lead, tail, t0, t1, along }: where it starts against the leg's
 * box (whose top left is level with the point before, straight above or below this one), how
 * long it is, which way it runs (degrees), whether a marker stands at its start or its end (1
 * or 0, so the CSS leaves room there; the marker's own half is already left out), its share of
 * the leg (0–1), from and to, by which it is drawn in turn, and how much of the way lies before
 * it (px), so a thread laid along the whole leg shows its own stretch of it there.
 * thread: the leg is one thread of the brush rather than a few strokes, laid in shorter pieces,
 *         so it curves smoothly.
 */
export function strokesOf({ run, rise, from, to }, side, thread = false) {
  const length = Math.hypot(run, rise) || 1;
  const [each, most] = thread ? [PIECE, PIECES_MOST] : [STROKE, STROKES_MOST];
  const count = Math.min(most, Math.max(1, Math.round(length / each)));
  // A quadratic curve from the point before (0, 0) to this one (run, rise), its control pushed
  // aside square to the leg twice the bow, so the curve passes the bow's width from the chord
  const bow = 2 * side * Math.min(BOW_MOST, length * BOW);
  const control = { x: run / 2 - (rise / length) * bow, y: rise / 2 + (run / length) * bow };
  const at = (t) => ({
    x: 2 * (1 - t) * t * control.x + t * t * run,
    y: 2 * (1 - t) * t * control.y + t * t * rise,
  });
  let along = 0;
  return Array.from({ length: count }, (_, k) => {
    const start = at(k / count);
    const end = at((k + 1) / count);
    const cutStart = k === 0 ? from : 0;
    const cutEnd = k === count - 1 ? to : 0;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const l = Math.hypot(dx, dy) || 1;
    const stroke = {
      x: fine(start.x - run + (dx / l) * cutStart),
      y: fine(start.y + (dy / l) * cutStart),
      length: fine(Math.max(0, l - cutStart - cutEnd)),
      angle: fine((Math.atan2(dy, dx) * 180) / Math.PI),
      lead: cutStart > 0 ? 1 : 0,
      tail: cutEnd > 0 ? 1 : 0,
      t0: Math.round((k / count) * 1000) / 1000,
      t1: Math.round(((k + 1) / count) * 1000) / 1000,
      along: fine(along),
    };
    along += stroke.length;
    return stroke;
  });
}
