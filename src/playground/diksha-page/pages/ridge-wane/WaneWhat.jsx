import { useRef } from 'react';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { MOON_FACE } from '../../given/parts/moon/pictures.js';
import '../../given/parts/dk-moon.css';
import { CRESCENT, HIM, MOONLIT, STARS } from './pictures.js';
import { useWaning } from './useWaning.js';
import './wane-what.css';

/**
 * "What is Diksha?": the full moon over a dark mountain. The picture stands still while one scrolls, for about a screen, and the moon wanes; its light leaves the snow, the stars come,
 * and where none come is Shiva, seated, the last of the moon in his hair. Nothing is added to the mountain and nothing of it moves: it is one dark shape (HIM), on which the moon's light had
 * painted rock and snow (MOONLIT). The declaration stands in his lap, Hindi left and English right, and is there from the beginning.
 *
 * words: words.what. The name (`by`) isn't shown, as the owner asked
 */
export function WaneWhat({ words }) {
  const { heading, hindi, lead, vow } = words;
  const way = useRef(null);
  const stage = useRef(null);
  const stars = useRef(null);
  const moon = useRef(null);
  const spot = useRef(null);
  const face = useRef(null);
  const state = useWaning({ way, stage, stars, moon, spot, face });
  return (
    <Section id="what" surface="night" column={false} className="dk-moon wane">
      <SectionHead
        id="what"
        className="wane__head"
        eyebrow={<span lang="hi" className="dk-moon__asks">{hindi}</span>}
        title={heading}
        align="center"
        mark={<TitleMark name="rule-m" />}
      />
      <div ref={way} className="wane__way">
        <div
          ref={stage}
          className="wane__stage"
          data-state={state}
          style={{ '--him': `url(${HIM})`, '--stars': `url(${STARS})`, '--crescent': `url(${CRESCENT})` }}
        >
          <div className="wane__sky" aria-hidden="true">
            <canvas ref={stars} className="wane__stars" />
            <div className="wane__him" />
            <img className="wane__moonlit" {...MOONLIT} alt="" decoding="async" />
            <div ref={spot} className="wane__moon">
              <canvas ref={moon} className="wane__moon-light" />
              <img ref={face} className="wane__moon-still" {...MOON_FACE} sizes="220px" alt="" decoding="async" />
            </div>
          </div>
          <div className="wane__words">
            <div className="wane__tongue" lang="hi">
              <p className="dk-moon__hindi t-statement-m">{lead.hindi}</p>
              {vow.map(({ hindi: said }) => (
                <p key={said} className="dk-moon__hindi dk-moon__hindi--said t-statement-m">{said}</p>
              ))}
            </div>
            <div className="wane__tongue">
              <p className="dk-moon__lead t-body">{lead.english}</p>
              {vow.map(({ english }) => (
                <p key={english} className="t-statement-m">{english}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
