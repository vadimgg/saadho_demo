import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Quote } from '#components/Quote.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './lamp-voice.css';

/**
 * Someone's words held in a lamp's light (ProseShrine, in the dark, and the lamp designs in
 * the archive, on the paper and the clay): the passage's emblem (a diya) is painted on above them, and as it
 * lights a pool of warm light comes up around the words, then breathes, very slowly, like a
 * flame in still air. Without an emblem the light alone holds them.
 *
 * Archive: `lit`, `additive`, `children` and size 'l' serve the archived lamp designs on the paper
 * and the clay (src/archive/program/prose/: ProseUnion, ProseBand; ProseLamp, ProseNight); the live
 * ProseShrine sets only quote, emblem and size 'm'.
 * size:     the words' size (Quote). The parent tunes the light (Lamplight, --lamp-*) and the
 *           diya on its root (lamp-voice.css).
 * lit:      when to light it. Left out, it lights as it comes into view; true / false lets
 *           the parent decide (when it lights something else with it).
 * sign:     the name written in script under the words (Quote).
 * align:    'center' (default) | 'start': the words and the diya on the axis, or from the left
 *           edge (the parent then places the light with --lamp-x).
 * additive: the light adds to the colour beneath it (Lamplight's blend 'add'). The voice then
 *           doesn't isolate, so its light reaches that ground: the parent holds the stacking
 *           context.
 * children: anything said after the words (a sacred line), held in the same light.
 */
export function LampVoice({ quote, emblem, size, lit, align = 'center', sign = false, additive = false, className, children }) {
  const ref = useRef(null);
  const auto = lit === undefined;
  // Lit once, on the way down: passed unseen, the lamp is simply lit (useArrival)
  const seen = useArrival(ref, 0.5);
  return (
    <div
      ref={auto ? ref : undefined}
      className={cx('lamp-voice', align === 'start' && 'lamp-voice--start', additive && 'lamp-voice--additive', className)}
      data-arrived={auto && seen.still ? 'still' : undefined}
    >
      <Lamplight lit={auto ? seen.arrived : lit} blend={additive ? 'add' : 'lay'} />
      {emblem && <Emblem className="lamp-voice__diya" name={emblem} drawn={auto ? seen.arrived : lit} />}
      <Quote quote={quote.text} name={quote.name} accent={quote.accent} size={size} align={align} sign={sign ? 'script' : undefined} />
      {children}
    </div>
  );
}
