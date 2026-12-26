import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './closing-mark.css';

/**
 * A closing call's brush marker, set over its words: the flame, the one the page keeps for a
 * lamp, is put down in gold as the close comes into view, and a lamp's light comes up around
 * it, then breathes (Lamplight). The Invitation at the top lit the diya; at the end only its
 * flame is left, kept burning for the reader to carry into the program. Another marker (a dot,
 * a drop) is put down unlit. Decorative.
 *
 * The parent places and spaces it: it is a box as wide as the parent makes it (the light
 * reaches for that room), holding the marker in its middle. The parent may size the marker
 * (--closing-mark) and tune the light (--lamp-*, on the className it passes).
 *
 * mark: 'dot' | 'drop' | 'flame' (icons/Ornament)
 */
export function ClosingMark({ mark, className }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.8);
  return (
    <div ref={ref} className={cx('closing-mark', className)} aria-hidden="true">
      {mark === 'flame' && <Lamplight lit={lit} />}
      <Ornament className="closing-mark__mark" name={mark} drawn={lit} />
    </div>
  );
}
