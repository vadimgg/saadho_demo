/*
  The way the thread takes: round the trunk, down to the next step, round again, and at last it hangs.

  It is a way round something that has a back: `round` is how far about the trunk it has gone, in half turns, each beginning at the left edge (even: over the
  front, to the right; odd: behind, and back to the left). What lies behind isn't seen. All in px of the tree's box.
*/

/** The tree as it is painted (paint/bark.py): the picture is 380 wide and repeats after 1280; its foot is 440 tall. */
export const TREE = { width: 380, tall: 1280, foot: 440 };

/** Where its middle is and how thick it is, at a height of it, in the page's px. `scale`: px to one of the painting's; `from`: where in the painting it begins. */
export const treeAt = (scale, from) => (y) => {
  const t = ((y / scale - from) / TREE.tall) * Math.PI * 2;
  return { middle: (190 + 7 * Math.sin(t + 0.6) + 4 * Math.sin(2 * t + 2)) * scale, half: 150 * (1 + 0.035 * Math.sin(t + 4) + 0.018 * Math.sin(3 * t + 1)) * scale };
};

/** The same tree from near, 620 by 760 (the end of the page). */
export const NEAR = { width: 620, tall: 760 };
export const nearAt = (scale) => (y) => {
  const t = y / scale / NEAR.tall;
  return { middle: (310 + 6 * Math.sin(t * 4.2 + 0.4)) * scale, half: 205 * (1 + 0.03 * Math.sin(t * 3.4 + 1)) * scale };
};

/** How each winding lies: for every time it crosses the front, how high it is at the left and at the right, in breadths of the thread from the winding's
    middle. By a hand: never quite even, and some go over the others. */
const LAID = [
  [[-4.2, -3.9], [-3.3, -3.1], [-2.3, -2.6], [-1.6, -1.5], [-0.7, -0.5], [0.1, 0.5], [1.3, 1.1], [1.9, 2.2], [2.9, 3.0], [3.7, 3.8]],
  [[-3.8, -4.0], [-3.1, -2.7], [-2.0, -2.0], [-1.1, -0.9], [-0.3, 0.2], [0.9, 0.8], [1.7, 2.1], [2.6, -4.1], [-4.4, 1.1], [2.9, 2.8], [3.8, 3.6]],
  [[-4.4, -4.1], [-3.3, -3.5], [-2.6, -2.2], [-1.4, -1.5], [-0.7, -0.4], [0.4, 0.3], [1.0, 1.4], [2.2, 2.0], [3.0, -1.6], [-3.2, 3.0], [3.1, 3.2], [4.1, 4.0]],
];

const STEP = 2;      // px of thread to one piece
const SLANTS = 300;  // px it comes down for each time it is seen between two steps
const LETS_GO = 0.3; // so far over the front it leaves the bark at the end

/** A line through the heights at each half turn, without corners. */
function heightAt(ys, at) {
  const i = Math.min(ys.length - 2, Math.floor(at));
  const t = at - i;
  const [a, b, c, d] = [ys[Math.max(0, i - 1)], ys[i], ys[i + 1], ys[Math.min(ys.length - 1, i + 2)]];
  const m = (c - a) * 0.32;
  const n = (d - b) * 0.32;
  return (2 * t ** 3 - 3 * t * t + 1) * b + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c + (t ** 3 - t * t) * n;
}

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/** A point of the way as it is seen: `turn` how far about the trunk (0 in front, in radians), at the height y, `lift` px over the bark. */
export function seen({ turn, y, lift, breadth, trunk }) {
  const { middle, half } = trunk(y);
  const r = half + breadth * 0.16 + lift;
  const sin = Math.sin(turn);
  const cos = Math.cos(turn);
  // One looks at it from a little above, so the front of each turn hangs a little lower
  const rim = clamp((Math.abs(sin) * r - half + breadth * 0.34) / (breadth * 0.5 + lift));
  return {
    x: middle + r * sin,
    y: y + cos * breadth * 0.34,
    shows: cos > -0.02 || (cos > -0.3 && Math.abs(sin) * r > half + 2),
    dim: clamp((0.98 - Math.cos(turn - 0.68)) / 0.95, 0, 1),
    rim: clamp(cos * 3),
    // At the tree's edge it goes round and away: one sees its end as round as it is
    thick: Math.max(0.3, Math.sqrt(1 - rim * rim)),
    edge: rim,
  };
}

/**
 * The whole way.
 *
 * steps:   the height of each winding's middle, px from the top of the tree
 * laid:    how each lies (LAID)
 * breadth: of the thread;  trunk(y): the tree at that height (treeAt, nearAt)
 * hangs:   how long the loose end is that hangs down after the last winding, px (0: it ends behind the tree)
 * Returns { piece(i, lift, sway), count, spans, loose }: one piece of it, standing so high over the bark (and, where it hangs, swung so far, in radians);
 * how many there are; the first and last piece of each winding; the piece from which it hangs.
 */
export function windingsOf({ steps, laid = LAID, breadth, trunk, hangs = 0 }) {
  const ys = [];
  const spans = [];
  steps.forEach((middle, k) => {
    const rows = laid[k % laid.length].map((row) => row.map((n) => middle + n * breadth * 0.86));
    if (k) {
      // Down the trunk to this one: behind, then over the front and behind again, as often as the room asks for
      const start = ys.at(-1);
      const down = rows[0][0] - start;
      const halves = Math.max(1, Math.round(down / SLANTS - 0.4)) * 2 + 1;
      for (let j = 1; j < halves; j++) ys.push(start + (down * j) / halves);
    }
    const begins = ys.length;
    rows.forEach((row) => ys.push(...row));
    spans.push([begins, ys.length - 1]);
  });
  const rounds = ys.length - 1;
  // Once more behind it, and out at the left, to where it lets go
  if (hangs) ys.push(ys.at(-1) + breadth * 1.1, ys.at(-1) + breadth * 1.5);

  const points = [];
  const numberAt = [0];
  for (let half = 0; half < ys.length - 1; half++) {
    const { half: r } = trunk(ys[half]);
    const count = Math.round(Math.hypot(Math.PI * r, ys[half + 1] - ys[half]) / STEP);
    const lets = half > rounds ? LETS_GO : 1;
    for (let n = 0; n < count * lets; n++) {
      const at = half + n / count;
      points.push({ turn: (at - 0.5) * Math.PI, y: heightAt(ys, at) + Math.sin(at * 7.3 + half) * breadth * 0.035 });
    }
    numberAt.push(points.length);
  }
  const loose = points.length;
  const round = (i, lift) => seen({ ...points[i], lift, breadth, trunk });
  const start = hangs ? round(loose - 1, 0) : null;
  const count = loose + Math.round(hangs / STEP);

  function hung(i, lift, sway) {
    // It goes on a little the way it came, and down in a wide bend
    const gone = (i - loose) * STEP;
    const bend = breadth * 2.6;
    const x = bend * (1 - Math.exp(-gone / bend)) + Math.sin(gone / 52) * breadth * 0.2;
    const y = gone - bend * 0.72 * (1 - Math.exp(-gone / bend));
    const t = gone / breadth;
    return { x: start.x + x + y * Math.sin(sway) * Math.min(1, gone / 90), y: start.y + y, shows: true, dim: start.dim * Math.exp(-t / 2), rim: 1, thick: 1, lift: lift + 3 * (1 - Math.exp(-t)) };
  }

  function piece(i, lift = 0, sway = 0) {
    const put = (n) => (n < loose || !hangs ? round(Math.min(n, loose - 1), lift) : hung(n, lift, sway));
    const p = put(i);
    const q = put(Math.min(count, i + 1));
    const dx = i < loose ? Math.abs(q.x - p.x) : q.x - p.x;
    const dy = q.y - p.y;
    const a = Math.atan2(dy, dx);
    return { lift, ...p, a: i < loose ? clamp(a, -0.8, 0.8) * (1 - p.edge) : a, long: Math.hypot(dx, dy), u: i * STEP, step: STEP };
  }
  return { piece, count, loose, spans: spans.map(([a, b]) => [numberAt[a], numberAt[b]]) };
}
