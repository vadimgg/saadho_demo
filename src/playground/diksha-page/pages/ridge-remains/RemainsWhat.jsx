import { useRef } from 'react';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { RemainsSky } from './RemainsSky.jsx';
import './remains-what.css';

/**
 * "What is Diksha?" under a full moon, which goes as one scrolls until only three strokes of ash are left of it. All of it stands still for that long, a little less than a screen;
 * the words, first all the Hindi, then all the English, are there from the first moment to the last.
 *
 * words: words.what. The name (`by`) isn't shown, as the owner asked
 */
export function RemainsWhat({ words }) {
  const { heading, hindi, lead, vow } = words;
  const room = useRef(null);
  const stage = useRef(null);
  return (
    <Section id="what" surface="night" column={false} className="remains-what">
      <div ref={room} className="remains-what__room">
        <div ref={stage} className="remains-what__stage">
          <RemainsSky room={room} stage={stage} />
          <SectionHead id="what" className="remains-what__head" eyebrow={<span lang="hi" className="remains-what__asks">{hindi}</span>} title={heading} align="center" mark={<TitleMark name="rule-m" />} />
          <div className="remains-what__words">
            <div className="remains-what__tongue" lang="hi">
              <p className="remains-what__hindi t-statement-m">{lead.hindi}</p>
              {vow.map(({ hindi: said }) => (
                <p key={said} className="remains-what__hindi remains-what__hindi--said t-statement-m">{said}</p>
              ))}
            </div>
            <div className="remains-what__tongue">
              <p className="remains-what__lead t-body">{lead.english}</p>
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
