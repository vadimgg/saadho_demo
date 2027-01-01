import { useCallback, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useFocusCount, useNear } from '#lib/hooks.js';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { SkyHour } from './SkyHour.jsx';
import { useInTurn } from './useInTurn.js';
import './sky-rebirth.css';

/** How far down the screen a line is lit as it comes up, and the least time between two of them. */
const LIT_AT = 0.7;
const PAUSE = 850;

const unsigned = (by) => by.replace(/^[–—-]\s*/, '');

/**
 * "Diksha is truly a rebirth": said in the last of the night, over the mountains, where day breaks. As one scrolls the lamp is lit, then a light goes through each of the three
 * lines, from its "from" to its "to", and after the last of them the sun comes onto the highest snow. Once; nothing is held.
 *
 * words:   words.initiation.rebirth
 * picture: the mountains at first light
 */
export function SkyRebirth({ words, picture }) {
  const { lead, lines, by } = words;
  const voice = useRef(null);
  // The lamp, each line, and the peak: in the order one comes to them
  const places = useRef([]);
  const place = (i) => (el) => {
    places.current[i] = el;
  };
  const reached = useFocusCount(places, useCallback(() => window.innerHeight * LIT_AT, []));
  const lit = useInTurn(reached, PAUSE);
  const isLit = lit > 0;
  const isNear = useNear(voice, isLit);
  return (
    <SkyHour hour="first-light" picture={picture} isDay={lit > lines.length + 1} peak={place(lines.length + 1)}>
      <figure ref={voice} className={cx('sky-rebirth', isLit && 'is-lit', lit > lines.length && 'is-said', !isNear && 'is-away')} data-nav="dark">
        <div ref={place(0)} className="sky-rebirth__lamp">
          <Lamplight lit={isLit} blend="add" />
          <BurningLamp name="diya-ink" lit={isLit} className="sky-rebirth__diya" />
        </div>
        <blockquote className="sky-rebirth__words">
          <p className="sky-rebirth__lead t-statement-l">{lead}</p>
          {lines.map((line, i) => (
            <p key={line} ref={place(i + 1)} className={cx('sky-rebirth__line t-statement-l', lit > i + 1 && 'is-lit')}>{line}</p>
          ))}
        </blockquote>
        <StrokesAround as="figcaption" className="sky-rebirth__by t-author">{unsigned(by)}</StrokesAround>
      </figure>
    </SkyHour>
  );
}
