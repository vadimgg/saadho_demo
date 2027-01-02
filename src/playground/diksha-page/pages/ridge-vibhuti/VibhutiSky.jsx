import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { END } from './pictures.js';
import { useVibhutiSky } from './useVibhutiSky.js';
import './vibhuti-sky.css';

/**
 * The full moon in painted clouds goes, until there is nothing, and where it stood the three lines of Shiva's vibhuti shine. Once, as one comes to it; passed unseen or come to
 * from below it is there whole. Its box is as wide as the moon; the clouds go past it on every side, behind all words. Its section clips it and is its own ground (`isolation`).
 * Decorative.
 */
export function VibhutiSky() {
  const canvas = useRef(null);
  const painting = useRef(null);
  // Its lower edge: it begins when one sees it whole
  const foot = useRef(null);
  const { arrived, still } = useArrival(foot);
  const state = useVibhutiSky({ canvas, painting, arrived, isStill: still });
  return (
    <div className="vibhuti-sky" data-state={state} aria-hidden="true">
      <div className="vibhuti-sky__clouds">
        <img ref={painting} className="vibhuti-sky__end" {...END} alt="" loading="lazy" decoding="async" />
        <canvas ref={canvas} className="vibhuti-sky__light" />
      </div>
      <span ref={foot} className="vibhuti-sky__foot" />
    </div>
  );
}
