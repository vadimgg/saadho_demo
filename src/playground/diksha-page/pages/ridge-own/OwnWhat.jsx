import { useRef } from 'react';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { cx } from '#lib/cx.js';
import { FlowNight } from './flow/FlowNight.jsx';
import { PaintedNight } from './PaintedNight.jsx';
import { useStays } from './useStays.js';
import './own-what.css';
import './flow/flow.css';

/**
 * "What is Diksha?" beside a painted night. The moon stands where Gurudev's face was on the screen before; it goes, and where it was are the three lines of ash. The disciple's declaration at its left:
 * all of it in Hindi, then all of it in English. On a phone the words are under it.
 *
 * The picture stays for about one screen of scrolling (`position: sticky`; on a laptop the words with it), so that whoever scrolls on without stopping sees all of it too: see usePaintedOver.
 *
 * words: words.what. The name (`by`) isn't shown, as the owner asked
 * flow:  the painting lies still under the first screen, which goes up from it (flow/FlowNight.jsx): { pace, stay }
 */
export function OwnWhat({ words, flow }) {
  const { heading, hindi, lead, vow } = words;
  const room = useRef(null);
  useStays(room);
  return (
    <Section id="what" surface="night" column={false} className={cx('own-what', flow && 'own-what--flow')} style={flow && { '--flow-stay': flow.stay }}>
      <div ref={room} className="own-what__room">
        {flow && <div className="own-what__track"><div className="own-what__sky"><div className="own-what__night"><FlowNight room={room} pace={flow.pace} /></div></div></div>}
        <div className="own-what__page" data-stays>
          <div className="own-what__hold">
            <div className="own-what__scene" data-stays>
              {!flow && <div className="own-what__night"><PaintedNight room={room} /></div>}
              <SectionHead
                id="what"
                eyebrow={<span lang="hi" className="own-what__asks">{hindi}</span>}
                title={heading}
                mark={<TitleMark name="rule-m" className="own-what__mark" />}
              />
            </div>
          </div>
          <div className="own-what__words">
            <div className="own-what__tongue" lang="hi">
              <p className="own-what__hindi t-statement-m">{lead.hindi}</p>
              {vow.map(({ hindi: said }) => <p key={said} className="own-what__hindi own-what__hindi--said t-statement-m">{said}</p>)}
            </div>
            <div className="own-what__tongue">
              <p className="own-what__lead t-body">{lead.english}</p>
              {vow.map(({ english }) => <p key={english} className="t-statement-m">{english}</p>)}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
