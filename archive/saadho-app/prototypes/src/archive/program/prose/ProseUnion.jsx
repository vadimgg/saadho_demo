import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { LampVoice } from '../../../components/program/prose/LampVoice.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';
import './prose-union.css';

/**
 * Prose as a letter on the paper, where Gurudev's words are set where two grounds meet: the
 * band behind them is two halves, the night's bark from one side and the clay from the other,
 * which come in from the screen's edges as the band arrives and meet under the words, so his
 * words about union are read across the seam, in the cream both grounds share (cream on the
 * paper, they appear only as the grounds pass in under them). Where they
 * meet, a pillar of light rises through the band from the diya on the seam, without
 * beginning or end (it fades out at the band's edges); the diya is painted on, its light comes
 * up on both grounds (LampVoice, additive), and the sacred line is written. The halves are
 * driven by the scroll where the browser can, so they meet as the band settles into view;
 * elsewhere they come together once it has. The band is `data-nav="dark"`, so the header
 * turns smoky over it, and the letter is signed off with a long, low stroke of the brush, as
 * ProseBand's is. Same props as ProsePlain.
 */
export function ProseUnion({ quote, emblem, invocation, ...letter }) {
  const ref = useRef(null);
  const met = useInView(ref, 0.5);
  const voice = quote && (
    <div ref={ref} className={cx('prose-union__band', met && 'is-met')} data-nav="dark">
      <span className="prose-union__half prose-union__half--start" aria-hidden="true" />
      <span className="prose-union__half prose-union__half--end" aria-hidden="true" />
      <span className="prose-union__pillar" aria-hidden="true" />
      <LampVoice className="prose-union__voice" quote={quote} emblem={emblem} size="l" lit={met} additive>
        {invocation && <Invocation className="prose-union__invocation" text={invocation} written={met} />}
      </LampVoice>
    </div>
  );
  const signOff = letter.coda && <Ornament className="prose-union__sign" name="rule-m" />;
  return <ProseLetter {...letter} className="prose-union" voice={voice} signOff={signOff} />;
}
