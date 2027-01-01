import { useEffect, useRef } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { drawKnot, knotOf } from './knot.js';
import { NEAR, nearAt, windingsOf } from './windings.js';
import { makeTwine } from './twine.js';

/** How the thread lies under the knot: windings.js, LAID. */
const LAID = [[[-2.9, -2.6], [-2.0, -1.6], [-0.8, -1.0], [-0.1, 0.1], [1.0, 0.9]]];
/** Where the winding is, of the picture's height, and the knot: so many breadths of the thread under it, and of the tree's half to the right of its middle. */
const WOUND = 0.33;
const KNOT = { under: 2.75, right: 0.12 };
/** The knot draws close so slowly, s, once one has come to it; the ends swing a little after, and are still. */
const CLOSES = 4.2;
const SWINGS = { far: 0.06, takes: 3.1, calms: 0.7, lasts: 6 };

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * Draws the thread round the near tree, and its two ends in a knot that draws close as `isCome` turns true; `isSeen` false (it was come to in a leap): it
 * is closed already. Returns { canvas }, the ref of what it is drawn on. Reduced motion: it is closed from the beginning.
 */
export function useTied(isCome, isLeapt) {
  const canvas = useRef(null);
  const closed = useRef(0);
  const isStill = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    let under = null;
    let parts = null;
    let frame = 0;
    let begun = 0;
    let isGone = false;

    function draw(sway) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(under, 0, 0);
      ctx.setTransform(parts.sharp, 0, 0, parts.sharp, 0, 0);
      drawKnot(ctx, parts.twine, knotOf({ ...parts.at, closed: ease(closed.current), sway }));
    }

    function step(now) {
      begun ||= now;
      const t = (now - begun) / 1000;
      closed.current = Math.min(1, t / CLOSES);
      const after = t - CLOSES * 0.72;
      const sway = after > 0 ? SWINGS.far * Math.sin((after / SWINGS.takes) * Math.PI * 2) * Math.exp(-after * SWINGS.calms) : 0;
      draw(sway);
      frame = after < SWINGS.lasts ? requestAnimationFrame(step) : 0;
    }

    async function measure() {
      const wide = el.offsetWidth;
      if (!wide) return;
      const scale = wide / NEAR.width;
      const twine = await makeTwine(30 * scale);
      if (isGone) return;
      const sharp = Math.min(2, window.devicePixelRatio || 1);
      const trunk = nearAt(scale);
      const y = NEAR.tall * WOUND * scale;
      el.width = Math.round(wide * sharp);
      el.height = Math.round(NEAR.tall * scale * sharp);
      under = document.createElement('canvas');
      under.width = el.width;
      under.height = el.height;
      const ground = under.getContext('2d');
      ground.setTransform(sharp, 0, 0, sharp, 0, 0);
      const way = windingsOf({ steps: [y], laid: LAID, breadth: twine.breadth, trunk });
      twine.lay(ground, (i) => way.piece(i), 0, way.count);
      const { middle, half } = trunk(y);
      parts = { twine, sharp, at: { at: { x: middle + half * KNOT.right, y: y + twine.breadth * KNOT.under }, breadth: twine.breadth, trunk } };
      if (isStill || isLeapt) closed.current = 1;
      draw(0);
      if (isCome && closed.current < 1 && !frame) frame = requestAnimationFrame(step);
    }

    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [isCome, isLeapt, isStill]);

  return canvas;
}
