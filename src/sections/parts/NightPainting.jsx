import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { focusVars } from './focusVars.js';
import './night-painting.css';

// How much of its room has come into view when it is lit
const SEEN_AT = 0.4;

/**
 * A painting (`backdrop`) set into the night, behind the words around it. Its box is the room
 * its subject keeps there, sized by the parent (`className`); the painting lies on it by its
 * subject (its `focus`, or its centre), spills past it on every side, and dissolves into the
 * night before its edges, so no edge of the picture is ever seen. Decorative.
 *
 * It comes up slowly, as a lamp is lit, as it comes into view: once, on the way down; passed
 * unseen, it is simply there (useArrival). `lit`: the parent says when instead.
 * children: a light over it. fetchPriority: the image's.
 * The parent sets its size and light in CSS (night-painting.css).
 */
export function NightPainting({ backdrop, className, lit, fetchPriority, children }) {
  const ref = useRef(null);
  const { arrived, still } = useArrival(ref, SEEN_AT);
  return (
    <div
      ref={ref}
      className={cx('night-painting', (lit ?? arrived) && 'is-lit', className)}
      aria-hidden="true"
      data-arrived={lit === undefined && still ? 'still' : undefined}
      style={focusVars(backdrop)}
    >
      <img className="night-painting__image" src={backdrop.src} alt="" fetchPriority={fetchPriority} decoding="async" />
      {children}
    </div>
  );
}
