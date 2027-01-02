import { useRef } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { NARROW } from '../../given/PaintedImage.jsx';
import { ASH, STONE } from './pictures.js';
import { useHand } from './useHand.js';
import './ash-moon.css';

/** The stone, the moon rubbed on it in ash, and the three lines three fingers make of it (useHand). Its section clips it. Decorative. */
export function AshMoon() {
  const kind = useMediaQuery(NARROW) ? 'narrow' : 'wide';
  const stone = useRef(null);
  return (
    <div className="ash-moon" aria-hidden="true">
      <div ref={stone} className="ash-moon__stone" style={{ '--ash-grain': `url(${STONE.grain})`, '--ash-wall': `url(${STONE.wall})` }} />
      <Ash key={kind} {...ASH[kind]} stone={stone} />
    </div>
  );
}

function Ash({ ash, hand, still, stone }) {
  const canvas = useRef(null);
  const moon = useRef(null);
  const isPlain = useHand({ canvas, moon, stone, ash, hand, ...STONE });
  const [left, top, right, bottom] = hand.box;
  const [from, to] = hand.fingers[1];
  const lines = <img className="ash-moon__ash" src={still} alt="" />;
  return (
    <div className="ash-moon__place" style={{ '--ash-left': left, '--ash-top': top, '--ash-wide': right - left, '--ash-high': bottom - top, '--ash-from': from, '--ash-long': to - from }}>
      <div ref={moon} className="ash-moon__moon" />
      {isPlain ? lines : <canvas ref={canvas} className="ash-moon__ash" />}
      <noscript>{lines}</noscript>
    </div>
  );
}
