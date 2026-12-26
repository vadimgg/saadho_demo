import { useRef } from 'react';
import { useInView } from '../../../lib/hooks.js';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { LampVoice } from '../../../components/program/prose/LampVoice.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';
import './prose-band.css';

/**
 * Prose as a letter on the paper, where Gurudev's words leave the paper: they are set on a band
 * of clay that runs from edge to edge of the screen, in cream, as a held moment between the
 * opening and the paragraphs. As the band arrives the passage's emblem, a diya, is painted on
 * above the words, in cream with its gold lit, and as its flame catches, its light comes up on
 * the clay (LampVoice, additive: the terracotta brightens toward amber around the flame, as
 * lamplight warms a wall, rather than being washed with ochre), then breathes, as night's does.
 * Once the emblem is painted, the sacred line under his name is written on. The band is as tall
 * as what it holds, and is marked `data-nav="dark"`, so the header turns smoky while it passes
 * beneath. The closing line is signed off with a long, low stroke of the brush (the rule-m
 * ornament) in place of the logo's wave, which read as a smile. With no words after the quote, the band ends
 * the section, and runs straight into a coloured one below it. The default design of `prose`.
 * Same props as ProsePlain.
 */
export function ProseBand({ quote, emblem, invocation, ...letter }) {
  const ref = useRef(null);
  const shown = useInView(ref, 0.4);
  const voice = quote && (
    <div ref={ref} className="prose-band__band" data-nav="dark">
      <LampVoice className="prose-band__voice" quote={quote} emblem={emblem} size="l" lit={shown} additive>
        {invocation && <Invocation className="prose-band__invocation" text={invocation} written={shown} />}
      </LampVoice>
    </div>
  );
  const signOff = letter.coda && <Ornament className="prose-band__sign" name="rule-m" />;
  const last = quote && !letter.body?.length && !letter.coda;
  return <ProseLetter {...letter} className={cx('prose-band', last && 'prose-band--last')} voice={voice} signOff={signOff} />;
}
