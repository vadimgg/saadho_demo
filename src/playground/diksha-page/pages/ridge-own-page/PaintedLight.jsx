import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './painted-light.css';

/** How wide it is drawn: 2.4 times its height (painted-light.css). A phone sees its middle, and is content with the smaller one */
const SIZES = '(max-width: 759.98px) 800px, max(min(167vw, 2568px), 100vw)';

/**
 * The light of the initiation, behind the mountains. The night is there first; the light comes up in it once, as one reaches it, and then it is still. They stand before its foot, and its upper end is
 * only a warmth behind the words above: nobody sees where it begins, nor where it ends.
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
