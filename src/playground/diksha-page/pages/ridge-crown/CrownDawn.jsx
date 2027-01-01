import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import { DAWN, EARTHSHINE, THIN_MOON } from './pictures.js';
import './crown-dawn.css';

// How wide the range is drawn (ridge.css, --ridge-w)
const SIZES = 'max(100vw, 1000px)';
// The light comes down the mountain in so many parts, each lower than the one before
const PARTS = ['summit', 'snow', 'land'];

/**
 * From the night to the sand, the mountains at the last dawn (ridge's RidgeHour, hour="first-light", with more sky). It is still night, and on the highest summit lies the last thin
 * moon. Then the first sun comes down the snow: once, as one comes to it. Passed unseen or come to from below, it is day. Only light changes, so reduced motion has the same.
 * Decorative.
 */
export function CrownDawn() {
  // The sun waits until the moon and its mountain have been seen by night: until their foot is on the screen
  const foot = useRef(null);
  const { arrived, mark } = useArrival(foot);
  return (
    <div className="crown-dawn" data-come={arrived || undefined} data-arrived={mark} aria-hidden="true">
      <div className="crown-dawn__sky" />
      <div className="crown-dawn__frame">
        <img className="crown-dawn__moon crown-dawn__moon--dark" {...EARTHSHINE} alt="" loading="lazy" decoding="async" />
        <img className="crown-dawn__moon" {...THIN_MOON} alt="" loading="lazy" decoding="async" />
        {/* Before the moon: it rests on the far side of the summit's edge */}
        <PaintedImage picture={DAWN.night} sizes={SIZES} className="crown-dawn__range" loading="lazy" decoding="async" />
        {PARTS.map((part) => (
          <PaintedImage key={part} picture={DAWN.light} sizes={SIZES} className={`crown-dawn__range crown-dawn__range--${part}`} loading="lazy" decoding="async" />
        ))}
        <span ref={foot} className="crown-dawn__foot" />
      </div>
    </div>
  );
}
