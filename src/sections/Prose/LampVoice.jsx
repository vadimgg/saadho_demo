import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useNear } from '#lib/hooks.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { Quote } from '#components/Quote.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { BurningLamp } from './BurningLamp.jsx';
import './lamp-voice.css';

/**
 * Someone's words held in a lamp's light: the passage's emblem (a diya) is painted on above them as
 * they come into view, and as it lights a pool of warm light comes up around the words, then
 * breathes, very slowly, like a flame in still air. Without an emblem the light alone holds them.
 * The parent tunes the light (Lamplight, --lamp-*) and the diya on its root (lamp-voice.css).
 *
 * A diya that is a small painting is a lamp that burns there (BurningLamp): larger, the light's heart is its flame, and
 * the words wait in the dusk until its light has spread to them. It is lit once the first of the words are on the screen, so
 * that one sees it being lit.
 *
 * quote:  { text, name, accent?, size? } (Quote)
 * children: the words as the parent sets them, in place of a quote; they come to their light by themselves, in no dusk, so the lamp is lit as the first of them comes into view
 * emblem: a brush emblem's name (Emblem) or a small painting's (BurningLamp)
 */
export function LampVoice({ quote, emblem, className, children }) {
  const voice = useRef(null);
  const words = useRef(null);
  const burns = emblem in PAINTED_ICONS;
  // Lit once, on the way down: passed unseen, the lamp is simply lit (useArrival)
  const { arrived, mark } = useArrival(burns ? words : voice, children ? 0.1 : 0.5);
  const isNear = useNear(voice, arrived);
  const Diya = burns ? BurningLamp : Emblem;
  return (
    <div ref={voice} className={cx('lamp-voice', burns && 'lamp-voice--burns', arrived && 'is-lit', !isNear && 'is-away', className)} data-arrived={mark}>
      <Lamplight lit={arrived} blend={burns ? 'add' : undefined} />
      {emblem && <Diya className="lamp-voice__diya" name={emblem} {...{ [burns ? 'lit' : 'drawn']: arrived }} />}
      <div ref={words} className={children ? undefined : 'lamp-voice__words'}>
        {children ?? <Quote quote={quote.text} name={quote.name} accent={quote.accent} size={quote.size ?? 'm'} align="center" />}
      </div>
    </div>
  );
}
