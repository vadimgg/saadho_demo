import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import bark from './bark.webp?url';
import { makeTwine } from './twine.js';
import { treeAt, TREE, windingsOf } from './windings.js';
import './thread-sign.css';

/** Three times round, and after the last step the end hangs loose: what is confirmed isn't tied yet. */
const LAID = [[[-1.1, -0.8], [-0.1, 0.1], [0.8, 1.1]]];
const BREADTH = 5.5;
const HANGS = 3.4;
/** How long it takes, ms. */
const WINDS = 1100;

/**
 * The sign of a step in the request's window: a piece of the tree as tall as its row, so that the three are one tree. As the step is confirmed the thread is
 * wound round it, and unwound as it is taken back. Reduced motion: it is there, or not.
 */
export function ThreadSign({ isConfirmed, index }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const far = useRef(0);

  useEffect(() => {
    const el = root.current;
    const sharp = Math.min(3, window.devicePixelRatio || 1);
    let frame = 0;
    let isGone = false;
    async function wind() {
      const twine = await makeTwine(BREADTH);
      if (isGone) return;
      const wide = el.offsetWidth;
      const tall = el.offsetHeight;
      canvas.current.width = wide * sharp;
      canvas.current.height = tall * sharp;
      const ctx = canvas.current.getContext('2d');
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
      const way = windingsOf({ steps: [tall / 2], laid: LAID, breadth: BREADTH, trunk: treeAt(wide / TREE.width, 0), hangs: index === 2 ? HANGS * BREADTH : 0 });
      const to = isConfirmed ? 1 : 0;
      const pace = prefersReducedMotion() ? Infinity : 1 / (isConfirmed ? WINDS : WINDS / 2);
      let then = performance.now();
      const step = (now) => {
        const by = Math.max(0, now - then) * pace;
        then = now;
        far.current = to ? Math.min(1, far.current + (Number.isNaN(by) ? 1 : by)) : Math.max(0, far.current - (Number.isNaN(by) ? 1 : by));
        const t = far.current;
        const tip = Math.round(t * t * (3 - 2 * t) * way.count);
        ctx.clearRect(0, 0, wide, tall);
        twine.lay(ctx, (i) => way.piece(i), 0, tip);
        if (tip > 2) twine.fray(ctx, way.piece(tip - 1));
        frame = far.current === to ? 0 : requestAnimationFrame(step);
      };
      step(performance.now());
    }
    if (isConfirmed || far.current > 0) wind();
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
    };
  }, [isConfirmed, index]);

  return (
    <span className="thread-sign" ref={root} style={{ '--bark': `url(${bark})`, '--row': index }}>
      <canvas className="thread-sign__thread" ref={canvas} />
    </span>
  );
}
