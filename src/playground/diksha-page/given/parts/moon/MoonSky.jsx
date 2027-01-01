import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { PaintedImage } from '../../PaintedImage.jsx';
import { NightPainting } from '#sections/parts/NightPainting.jsx';
import { MOON_FACE } from './pictures.js';
import { useMoonRise } from './useMoonRise.js';
import './moon-sky.css';

/**
 * The full moon coming up, in the room it keeps on the page: as wide as the moon, its clouds and its light going far past it on every side, behind all words. Its section
 * clips it and is its own ground (`isolation`), and says how wide the moon is (`--moon-w`).
 *
 * sky:   one of pictures.js SKIES, or skyWith(a picture of clouds). The same object each time
 * sizes: how wide the picture of the moon is drawn, for the browser to choose by: 1.064 times the moon
 * range: a picture that lies before the moon as wide as the screen and takes its light, `{ src, width, height, peak, srcSet?, narrow? }` (PaintedImage): no sky over it (transparent), `peak` how far down it its
 *        highest point is. The moon comes up from behind it
 * Decorative.
 */
export function MoonSky({ sky, sizes, range }) {
  const room = useRef(null);
  const clouds = useRef(null);
  const canvas = useRef(null);
  const face = useRef(null);
  const { arrived, still } = useArrival(room, 0.2);
  const state = useMoonRise({ canvas, place: room, face, clouds, sky, arrived, isStill: still });
  return (
    <div ref={room} className={cx('dk-moon-sky', sky.behind && 'dk-moon-sky--bank')} data-state={state} data-come={arrived || undefined} aria-hidden="true">
      {sky.behind && (
        <div ref={clouds} className="dk-moon-sky__clouds">
          {/* The moon lights it, not its own coming into view */}
          <NightPainting className="dk-moon-sky__painting" backdrop={sky.behind} lit />
        </div>
      )}
      <canvas ref={canvas} className="dk-moon-sky__light" />
      <img ref={face} className="dk-moon-sky__still" {...MOON_FACE} sizes={sizes} alt="" loading="lazy" decoding="async" />
      {range && (
        <div className="dk-moon-sky__range" style={{ '--range-shape': range.height / range.width, '--range-peak': range.peak }}>
          <PaintedImage picture={range} loading="lazy" decoding="async" />
          <PaintedImage picture={range} className="dk-moon-sky__range-lit" loading="lazy" decoding="async" />
        </div>
      )}
    </div>
  );
}
