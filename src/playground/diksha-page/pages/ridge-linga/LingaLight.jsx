import { useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useHydrated } from '#lib/hooks.js';
import { LIGHT, LINGA, NEW_MOON, PILLAR } from './pictures.js';
import './linga-light.css';

// How much of its room has come into view when it begins, as NightPainting
const SEEN_AT = 0.4;
// What has to be there before it begins
const PICTURES = 4;
// He comes out of the light in so many parts: each the same picture behind a wider opening, the last without one
const OPENINGS = ['first', 'second', 'third', 'fourth', 'whole'];

/**
 * The pillar of light, and who stands in it. The pillar comes up over its mountains; they sink into the night, and it is alone; then the light opens from its own place outwards, and a
 * Linga is there, half night, half fire, the pillar's light behind his head; last, by itself, the new moon on it.
 *
 * Only light changes, nothing moves or grows: every picture lies in its place from the start. Once, on the way down; passed unseen, or come to from below, all is there (useArrival).
 * `scene` of DkInitiation. Decorative.
 */
export function LingaLight() {
  const room = useRef(null);
  const isNear = useHydrated();
  const [come, setCome] = useState(() => new Set());
  const { arrived, mark } = useArrival(room, SEEN_AT);
  const picture = (name, { src, srcSet, width, height }) => ({
    src, srcSet, width, height,
    sizes: srcSet && 'clamp(860px, 104vw, 1640px)',
    alt: '',
    loading: isNear ? 'eager' : 'lazy',
    decoding: 'async',
    // It may have come before the script did
    ref: (image) => image?.complete && image.naturalWidth && setCome((had) => (had.has(name) ? had : new Set(had).add(name))),
    onLoad: () => setCome((had) => (had.has(name) ? had : new Set(had).add(name))),
  });
  return (
    <div ref={room} className={cx('linga-light', arrived && come.size === PICTURES && 'is-lit')} data-arrived={mark} aria-hidden="true">
      <div className="linga-light__painting">
        <div className="linga-light__pillar">
          <img {...picture('light', LIGHT)} />
          <img className="linga-light__mountains" {...picture('pillar', PILLAR)} />
        </div>
        {OPENINGS.map((opening) => (
          <img key={opening} className={`linga-light__linga linga-light__linga--${opening}`} {...picture('linga', LINGA)} />
        ))}
      </div>
      <img className="linga-light__moon" {...picture('moon', NEW_MOON)} />
    </div>
  );
}
