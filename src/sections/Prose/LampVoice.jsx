import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Quote } from '#components/Quote.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './lamp-voice.css';

/**
 * Someone's words held in a lamp's light: the passage's emblem (a diya) is painted on above them as
 * they come into view, and as it lights a pool of warm light comes up around the words, then
 * breathes, very slowly, like a flame in still air. Without an emblem the light alone holds them.
 * The parent tunes the light (Lamplight, --lamp-*) and the diya on its root (lamp-voice.css).
 *
 * quote: { text, name, accent?, size? } (Quote)
 */
export function LampVoice({ quote, emblem, className, Diya = Emblem }) {
  const ref = useRef(null);
  // Lit once, on the way down: passed unseen, the lamp is simply lit (useArrival)
  const { arrived, still } = useArrival(ref, 0.5);
  return (
    <div ref={ref} className={cx('lamp-voice', className)} data-arrived={still ? 'still' : undefined}>
      <Lamplight lit={arrived} />
      {emblem && <Diya className="lamp-voice__diya" name={emblem} drawn={arrived} />}
      <Quote quote={quote.text} name={quote.name} accent={quote.accent} size={quote.size ?? 'm'} align="center" />
    </div>
  );
}
