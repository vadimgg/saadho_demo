import { useRef } from 'react';
import { ASH, FACE, SKY } from './pictures.js';
import { useGoing } from './useGoing.js';
import './remains-sky.css';

const PICTURES = { sky: SKY, ash: ASH, face: FACE };

/**
 * The sky behind "What is Diksha?": a full moon between painted clouds, and, once the reader's scrolling has let it go, the three strokes of ash that lay across it all along.
 * What is in the page is the end, in three pictures, the clouds by night, the stars, the ash; on them lies the canvas in which the moon is still there (remainsLight.js, useGoing.js).
 * It fills the stage, and lies behind its words. Decorative.
 *
 * room, stage: refs of the part and of what stands still in it
 */
export function RemainsSky({ room, stage }) {
  const canvas = useRef(null);
  const painting = useRef(null);
  const state = useGoing({ room, stage, canvas, painting }, PICTURES);
  const painted = { alt: '', decoding: 'async', loading: 'lazy' };
  return (
    <div className="remains-sky" data-state={state} aria-hidden="true">
      <div className="remains-sky__frame" style={{ '--sky-shape': SKY.width / SKY.height, '--moon-y': SKY.moon.y }}>
        <img ref={painting} className="remains-sky__night" src={SKY.night} width={SKY.width} height={SKY.height} {...painted} />
        <img className="remains-sky__left" src={SKY.stars} width={SKY.width} height={SKY.height} {...painted} />
        <img className="remains-sky__left remains-sky__ash" src={ASH.src} width={ASH.width} height={ASH.height} style={{ '--ash-w': ASH.wide }} {...painted} />
      </div>
      <canvas ref={canvas} className="remains-sky__light" />
    </div>
  );
}
