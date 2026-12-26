import { useMemo, useRef } from 'react';
import { useInView } from '../../lib/hooks.js';
import { cx } from '../../lib/cx.js';
import { waveEdge, WAVE_EDGE_SIZE } from './waveEdge.js';
import './wave-edge.css';

/**
 * Prototype: the seam between two sections as a wave, not a straight line. It is the top of
 * the section below (its colours are set on that section: --edge its own, --edge-ink the
 * brush line's, --edge-band the paler wash), laid over the foot of the one above; place it
 * as the section's first child. It is painted on from the left as it comes into view.
 *
 * kind: 'wave-line' (a wave with a brush line above it) or 'wave-double' (two waves);
 * drawn: true paints it on; left out, it paints itself on as it scrolls into view.
 */
export function WaveEdge({ kind, drawn, className }) {
  const paths = useMemo(() => waveEdge(kind), [kind]);
  const ref = useRef(null);
  const seen = useInView(ref, 0.5);
  const on = drawn ?? seen;
  return (
    <span ref={ref} className="wave-edge-wrap" aria-hidden="true">
    <svg
      className={cx('wave-edge', on && 'is-drawn', className)}
      viewBox={`0 0 ${WAVE_EDGE_SIZE.width} ${WAVE_EDGE_SIZE.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {paths.band && <path className="wave-edge__band" d={paths.band} />}
      <path className="wave-edge__edge" d={paths.edge} />
      {paths.line && <path className="wave-edge__line" d={paths.line} />}
    </svg>
    </span>
  );
}
