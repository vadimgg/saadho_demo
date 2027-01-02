import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './painted-light.css';

/** How wide it is drawn (painted-light.css) */
const SIZES = 'clamp(760px, 100vw, 1760px)';

/**
 * The light of the initiation, in the gap between the two mountains. The night is there first; the light comes up in it once, as one reaches it, and then it is still.
 *
 * dark, light: the same painting without it and with it, one lying on the other, as PaintedImage takes them
 * Decorative. It is the `scene` of DkInitiation's shrine.
 */
export function PaintedLight({ dark, light }) {
  const ref = useRef(null);
  const { arrived, still } = useArrival(ref, 0.45);
  return (
    <div ref={ref} className={cx('painted-light', arrived && 'is-lit', still && 'is-still')} aria-hidden="true">
      <PaintedImage picture={dark} sizes={SIZES} className="painted-light__night" loading="lazy" decoding="async" />
      <PaintedImage picture={light} sizes={SIZES} className="painted-light__light" loading="lazy" decoding="async" />
    </div>
  );
}
