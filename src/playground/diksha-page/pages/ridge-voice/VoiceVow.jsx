import { useRef } from 'react';
import { DkSpoken } from '../../given/parts/DkSpoken.jsx';
import { useSpoken } from '../../given/parts/useSpoken.js';
import { loosened } from '../../given/lineBreaks.js';
import './voice-vow.css';

/**
 * The disciple's declaration, one tongue under the other: all of it in Hindi, large and in gold, for it is the vow itself; then all of it in English, a step quieter, saying it again. Each
 * sentence grows light as one reaches it. What only tells that it is a declaration is small.
 *
 * words: words.what
 */
export function VoiceVow({ words }) {
  const { lead, vow } = words;
  const said = useRef([]);
  const { spoken, mark } = useSpoken(said, { pace: 1200 });
  const place = (i) => ({ ref: (el) => (said.current[i] = el), 'data-arrived': mark(i) });
  return (
    <div className="voice-vow">
      <div className="voice-vow__tongue" lang="hi">
        <p className="voice-vow__lead t-highlight">{lead.hindi}</p>
        {vow.map(({ hindi }, i) => (
          <div key={hindi} {...place(i)}>
            <DkSpoken {...spoken(i)} gold large>{loosened(loosened(hindi, 'संकल्प'), 'बढ़ता')}</DkSpoken>
          </div>
        ))}
      </div>
      <div className="voice-vow__tongue">
        <p className="voice-vow__lead t-body">{lead.english}</p>
        {vow.map(({ english }, i) => (
          <div key={english} {...place(vow.length + i)}>
            <DkSpoken className="voice-vow__english t-title-s" {...spoken(vow.length + i)}>{english}</DkSpoken>
          </div>
        ))}
      </div>
    </div>
  );
}
