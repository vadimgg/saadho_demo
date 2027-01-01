import { useRef } from 'react';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { DkSpoken } from '../../given/parts/DkSpoken.jsx';
import { useSpoken } from '../../given/parts/useSpoken.js';
import './voice-rebirth.css';

/**
 * "Diksha is truly a rebirth": four large lines under the lamp, each grown light as one reaches it, the three it leads to in gold; and who says it.
 *
 * said: words.initiation.rebirth
 */
export function VoiceRebirth({ said }) {
  const lines = useRef([]);
  // The lamp over them is lit first
  const { spoken, mark } = useSpoken(lines, { pace: 900, first: 900 });
  return (
    <figure className="voice-rebirth">
      <blockquote className="voice-rebirth__lines">
        {[said.lead, ...said.lines].map((line, i) => (
          <div key={line} ref={(el) => (lines.current[i] = el)} data-arrived={mark(i)}>
            <DkSpoken {...spoken(i)} gold={i > 0} large>{line}</DkSpoken>
          </div>
        ))}
      </blockquote>
      <StrokesAround as="figcaption" className="voice-rebirth__by t-author">{said.by.replace(/^[–—-]\s*/, '')}</StrokesAround>
    </figure>
  );
}
