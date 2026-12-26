import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Invocation } from './Invocation.jsx';
import { LampVoice } from './LampVoice.jsx';
import { ProseLetter } from './ProseLetter.jsx';
import './prose-shrine.css';

/**
 * Prose as a letter read in a shrine at night: the night's letter (ProseLetter), with the passage's
 * painting (its `backdrop`) set into the night between our words and Gurudev's. Its subject
 * (the painting's centre, or its `focus`) glows faintly there, under the opening lines, and
 * his words are read beneath it, under the
 * diya (LampVoice), whose own light is turned down so the painting stays the one glow. The
 * painting comes up as it arrives (once, on the way down: passed unseen, it is simply there,
 * useArrival) and dissolves into the night at its edges, under the words around it. Without a backdrop it is the letter alone. Same props as the kind's typedef (pages/program/programContent.js).
 */
export function ProseShrine({ quote, emblem, invocation, backdrop, ...letter }) {
  const ref = useRef(null);
  const lit = useArrival(ref, 0.4);
  const painting = backdrop && (
    <div
      ref={ref}
      className={cx('prose-shrine__painting', lit.arrived && 'is-lit')}
      aria-hidden="true"
      data-arrived={lit.still ? 'still' : undefined}
      style={backdrop.focus && { '--focus-x': backdrop.focus.x, '--focus-y': backdrop.focus.y }}
    >
      <img className="prose-shrine__image" src={backdrop.src} alt="" decoding="async" />
    </div>
  );
  const words = quote && <LampVoice className="prose-shrine__voice" quote={quote} emblem={emblem} size={quote.size ?? 'm'} />;
  const voice = (painting || words) && (
    <>
      {painting}
      {words}
    </>
  );
  const signOff = invocation && <Invocation className="prose-shrine__invocation" text={invocation} />;
  const mark = <Ornament className="prose-shrine__rule" name="rule-m" />;
  return (
    <ProseLetter
      {...letter}
      style={backdrop?.night && { '--night-painted': backdrop.night }}
      className={cx('prose-shrine', painting && 'prose-shrine--painted')}
      surface="night"
      voice={voice}
      signOff={signOff}
      mark={mark}
    />
  );
}

export default island(ProseShrine);
