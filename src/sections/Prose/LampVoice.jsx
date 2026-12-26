import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { Quote } from '#components/Quote.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './lamp-voice.css';

/**
 * Someone's words held in a lamp's light: the passage's emblem (a diya) is painted on above them as
 * they come into view, and as it lights a pool of warm light comes up around the words, then
 * breathes, very slowly, like a flame in still air. Without an emblem the light alone holds them.
 * The parent tunes the light (Lamplight, --lamp-*) and the diya on its root (lamp-voice.css).
 *
 * quote:  { text, name, accent?, size? } (Quote)
 * emblem: a brush emblem's name (Emblem) or a small painting's (PaintedIcon)
 */
export function LampVoice({ quote, emblem, className }) {
  const ref = useRef(null);
  // Lit once, on the way down: passed unseen, the lamp is simply lit (useArrival)
  const { arrived, still } = useArrival(ref, 0.5);
  const Diya = emblem in PAINTED_ICONS ? PaintedIcon : Emblem;
  return (
    <div ref={ref} className={cx('lamp-voice', className)} data-arrived={still ? 'still' : undefined}>
      <Lamplight lit={arrived} />
      {emblem && <Diya className="lamp-voice__diya" name={emblem} drawn={arrived} />}
      <Quote quote={quote.text} name={quote.name} accent={quote.accent} size={quote.size ?? 'm'} align="center" />
    </div>
  );
}
