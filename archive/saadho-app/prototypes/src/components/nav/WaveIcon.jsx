import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion.js';

/*
  The menu icon, drawn from the logo's mark: its two waves, the shorter one on top.
  Opening flattens them, stacks them and crosses them into a close mark. Closing lets
  them fall back into waves with a small bounce, like water settling.

  Ported from saadho-animations/menu/saadho-menu.js (same geometry and motion), so
  the icon designed there is the one on the site.
*/

/* Poses in a 28 × 28 box. x, y: the middle of the stroke; len: end to end;
   sag: how far the middle dips below the ends; w: weight; rot: degrees. */
const WAVES = [
  { x: 14, y: 10.2, len: 15.5, sag: 1.4, w: 2.15 },
  { x: 14, y: 17.3, len: 22, sag: 1.75, w: 2.35 },
];
const STACKED = [
  { x: 14, y: 14, len: 18, sag: 0, w: 2.2 },
  { x: 14, y: 14, len: 18, sag: 0, w: 2.2 },
];
const CROSSED = [
  { len: 21, w: 2.15, rot: 45 },
  { len: 21, w: 2.15, rot: -45 },
];
const SAMPLES = 28;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);
const back = (t, s) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const f = (n) => (Math.round(n * 100) / 100).toString();

// q1: 0 = waves, 1 = flat and stacked. q2: 0 = level, 1 = crossed. Values past 0…1 overshoot.
function stroke(i, q1, q2) {
  const a = WAVES[i];
  const b = STACKED[i];
  const c = CROSSED[i];
  return {
    x: lerp(a.x, b.x, q1),
    y: lerp(a.y, b.y, q1),
    sag: lerp(a.sag, b.sag, q1),
    len: lerp(lerp(a.len, b.len, q1), c.len, q2),
    w: lerp(lerp(a.w, b.w, q1), c.w, q2),
    rot: c.rot * q2,
  };
}

// A brush stroke: the centre line dips like the logo's waves and flattens at the ends; the
// weight swells in the middle and is a touch heavier where the brush lands (left), round ends.
function outline(s) {
  const r = (s.rot * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const h = s.len / 2;
  const top = [];
  const bot = [];
  const half = (u, v) => (s.w / 2) * (0.64 + 0.36 * Math.sqrt(v)) * (1 - 0.09 * u);
  for (let k = 0; k <= SAMPLES; k++) {
    const u = -1 + (2 * k) / SAMPLES;
    const v = 1 - u * u;
    const lx = u * h;
    const ly = s.sag * (v * v - 0.5);
    const tx = h;
    const ty = -4 * s.sag * u * v;
    const tl = Math.hypot(tx, ty);
    const nx = -ty / tl;
    const ny = tx / tl;
    const hw = half(u, v);
    for (const [list, side] of [
      [top, -1],
      [bot, 1],
    ]) {
      const px = lx + nx * hw * side;
      const py = ly + ny * hw * side;
      list.push(`${f(s.x + px * cos - py * sin)} ${f(s.y + px * sin + py * cos)}`);
    }
  }
  const rR = f(half(1, 0));
  const rL = f(half(-1, 0));
  return (
    `M${top.join('L')}` +
    `A${rR} ${rR} 0 0 1 ${bot[SAMPLES]}` +
    `L${bot.slice(0, SAMPLES).reverse().join('L')}` +
    `A${rL} ${rL} 0 0 1 ${top[0]}Z`
  );
}

/* Open: flatten and meet in the middle, then turn into the cross with a small overshoot.
   Close: turn back level, then part into waves that bounce once and settle. */
export const OPEN_MS = 620;
export const CLOSE_MS = 680;
const openAt = (t, a1, a2) => [lerp(a1, 1, inOut(seg(t, 0, 0.42))), lerp(a2, 1, back(seg(t, 0.3, 1), 1.35))];
const closeAt = (t, a1, a2) => [lerp(a1, 0, back(seg(t, 0.26, 1), 1.7)), lerp(a2, 0, inOut(seg(t, 0, 0.4)))];

const paths = (q) => [outline(stroke(0, q[0], q[1])), outline(stroke(1, q[0], q[1]))];
const REST = paths([0, 0]);
const CROSS = paths([1, 1]);

/**
 * The two waves, or (open) the cross they make. Changing `open` plays the motion;
 * the first render simply shows the pose, so nothing plays on load.
 */
export function WaveIcon({ open = false, className = '' }) {
  const svg = useRef(null);
  const q = useRef(open ? [1, 1] : [0, 0]);
  const raf = useRef(0);
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const els = svg.current?.querySelectorAll('path');
    if (!els) return undefined;
    const draw = () => paths(q.current).forEach((d, i) => els[i].setAttribute('d', d));
    cancelAnimationFrame(raf.current);
    if (prefersReducedMotion()) {
      q.current = open ? [1, 1] : [0, 0];
      draw();
      return undefined;
    }
    const from = q.current.slice();
    const dur = open ? OPEN_MS : CLOSE_MS;
    const at = open ? openAt : closeAt;
    let t0 = null;
    const step = (now) => {
      if (t0 === null) t0 = now;
      const t = Math.min(1, (now - t0) / dur);
      q.current = at(t, from[0], from[1]);
      draw();
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [open]);

  // The pose at mount only: after that the motion owns the paths, so a re-render
  // mid-motion never snaps them back
  const initial = useRef(open ? CROSS : REST).current;
  return (
    <svg ref={svg} className={`wave-icon ${className}`} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <path d={initial[0]} />
      <path d={initial[1]} />
    </svg>
  );
}
