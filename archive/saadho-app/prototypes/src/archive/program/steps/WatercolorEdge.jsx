// Kept for the archived StepsDusk, the only design that still paints watercolour edges.
import { useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { PAINTINGS } from './watercolorPaintings.js';
import './watercolor-edge.css';

/**
 * Where one surface of the page turns into another as a watercolour: a band of painted hills or
 * mist, as wide as its parent, whose top is the surface above it and whose foot the surface
 * below (each painting is graded to the two it joins). Until the painting has loaded and come
 * into view the band is a plain fade from one surface to the other; then the painting soaks
 * into it. Decorative, so hidden from readers; fetched lazily, as it nears the screen.
 *
 * name: the painting (paintings.js). An unknown name draws nothing.
 * The parent places it (className): its margins, and a full-bleed reach if it sits in a column.
 */
export function WatercolorEdge({ name, className }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.15);
  const [loaded, setLoaded] = useState(false);
  const painting = PAINTINGS[name];
  if (!painting) return null;
  return (
    <div
      ref={ref}
      className={cx('watercolor-edge', seen && loaded && 'is-shown', className)}
      style={{
        '--edge-top': `var(${painting.top})`,
        '--edge-foot': `var(${painting.foot})`,
        '--edge-focus': painting.focus,
        '--edge-depth': painting.depth,
      }}
      aria-hidden="true"
    >
      <img
        className="watercolor-edge__painting"
        src={painting.src}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
