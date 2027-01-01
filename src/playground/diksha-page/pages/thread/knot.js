import { seen } from './windings.js';

/*
  The knot at the end of the page: the thread's two ends, each a loop through the other's, and then hanging down. Drawn from loose to closed.
  All in breadths of the thread, from the knot's middle; the right end is the left one seen in a mirror.
*/

// Where each goes, loose and closed: in along the winding, over, round the other's loop, back, and down. The last four differ: no two ends hang alike
const LOOSE = [[-7.5, -0.5], [-5.2, -0.5], [-2.9, -0.7], [0, -1.3], [2.5, -1.75], [3.9, 0.05], [2.6, 1.8], [0, 1.5], [-2.7, 1.0]];
const CLOSED = [[-7.5, -0.9], [-5.2, -0.55], [-2.1, -0.44], [0, -0.74], [1.0, -1.02], [1.74, 0], [1.0, 1.04], [0, 0.8], [-1.35, 0.56]];
const HANGS = [
  { loose: [[-4.4, 1.5], [-5.2, 3.0], [-5.1, 4.8], [-5.3, 6.6]], closed: [[-2.0, 1.5], [-1.75, 3.6], [-1.3, 6.0], [-1.55, 8.6]] },
  { loose: [[-4.2, 1.5], [-4.9, 2.9], [-4.7, 4.4], [-4.9, 5.6]], closed: [[-2.3, 1.4], [-2.55, 3.1], [-2.3, 5.0], [-2.75, 6.9]] },
];

const STEP = 1;   // px of thread to one piece: fine, for it goes round in narrow bends
// Between which of the points above it lies under the other: where the legs cross in the middle. The other lies under it everywhere else
const UNDER = [[2.45, 3.55], [6.45, 7.55]];

const mix = (a, b, t) => a + (b - a) * t;

/** A smooth line through points, at `at` (1.5: half way from the second to the third). */
function through(points, at) {
  const i = Math.min(points.length - 2, Math.floor(at));
  const t = at - i;
  const p = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
  return [0, 1].map((c) => {
    const [a, b, d, e] = p.map((q) => q[c]);
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
  });
}

/**
 * The two ends as they lie when the knot is so far closed (0-1).
 *
 * at: { x, y } the knot's middle;  breadth: of the thread;  trunk: the tree (windings.js);  sway: how far the ends swing (radians)
 * Returns [{ piece(i), count, unders, left }, …]: the pieces (twine.js); between which of them it lies under the other (UNDER).
 */
export function knotOf({ at, breadth, trunk, closed, sway = 0 }) {
  return [-1, 1].map((side, end) => {
    const open = [...LOOSE, ...HANGS[end].loose];
    const points = [...CLOSED, ...HANGS[end].closed].map(([x, y], i) => [mix(open[i][0], x, closed), mix(open[i][1], y, closed)]);
    const { middle, half } = trunk(at.y);
    // In from the tree's edge, along the winding
    points[0][0] = -((side < 0 ? at.x - (middle - half) : middle + half - at.x) / breadth + 0.14);
    const many = [];
    for (let k = 0; k <= (points.length - 1) * 40; k++) {
      const n = k / 40;
      const [x, y] = through(points, n);
      const swung = Math.max(0, y - 1.4) * Math.sin(sway * (end ? 0.8 : 1)) * (n > 8 ? 1 : 0);
      many.push({ n, x: at.x - side * x * breadth + swung * breadth, y: at.y + y * breadth });
    }
    // The same way in even steps
    const way = [];
    let gone = 0;
    for (let k = 1; k < many.length; k++) {
      const [p, q] = [many[k - 1], many[k]];
      const long = Math.hypot(q.x - p.x, q.y - p.y);
      while (way.length * STEP <= gone + long) {
        const t = (way.length * STEP - gone) / long;
        way.push({ x: mix(p.x, q.x, t), y: mix(p.y, q.y, t), n: mix(p.n, q.n, t) });
      }
      gone += long;
    }
    const numberAt = (n) => way.findIndex((p) => p.n >= n);
    function piece(i) {
      const p = way[Math.min(i, way.length - 1)];
      const q = way[Math.min(i + 1, way.length - 1)];
      const o = p === q ? way[way.length - 2] : p;
      const turn = Math.asin(Math.max(-1, Math.min(1, (p.x - middle) / (half + breadth * 0.16))));
      const { dim, thick } = seen({ turn, y: p.y, lift: 0, breadth, trunk });
      const isKnot = p.n > 2 && p.n < 8.5;
      // A piece is drawn longer than it is: in a narrow bend its outer side would show gaps. The thread's picture runs on from where the winding has it, and is another one for each end
      return { x: p.x, y: p.y, a: Math.atan2(q.y - o.y, q.x - o.x), u: i * STEP + end * breadth * 23, step: STEP, long: STEP * 1.8, dim: dim * 0.9, thick, rim: thick < 0.98 ? 0 : 1, lift: isKnot ? 4 : 2, shows: true };
    }
    return { piece, count: way.length, unders: UNDER.map(([from, to]) => [numberAt(from), numberAt(to)]) };
  });
}

/** Draws them: first what lies under, then what lies over it. */
export function drawKnot(ctx, twine, [left, right]) {
  const lay = (piece, from, to) => twine.lay(ctx, piece, from, to, Infinity);
  const [[a, b], [c, d]] = left.unders;
  const [[e, f], [g, h]] = right.unders;
  // The left one's middle and all the right one's loops and ends lie lowest
  lay(left.piece, a - 28, b + 28);
  lay(left.piece, c - 28, d + 28);
  lay(right.piece, 0, e);
  lay(right.piece, f, g);
  lay(right.piece, h, right.count);
  twine.fray(ctx, right.piece(right.count - 1));
  lay(left.piece, 0, a);
  lay(left.piece, b, c);
  lay(left.piece, d, left.count);
  twine.fray(ctx, left.piece(left.count - 1));
  lay(right.piece, e, f);
  lay(right.piece, g, h);
}
