import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { NightPainting } from '#sections/parts/NightPainting.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { MoonPlace, MoonSky } from './MoonSky.jsx';
import { rise } from './moonWays.js';
import { LIT_CLOUDS, MOONS, NIGHT_CLOUDS } from './pictures.js';
import './moon-what.css';

/** What is Diksha: the full moon comes up between storm clouds, and under it the disciple's declaration, each Hindi line with its English. */
export function MoonWhat({ id, words, by }) {
  const places = useRef([]);
  const room = useRef(null);
  const { arrived, still } = useArrival(room, 0.2);
  return (
    <Section id={id} surface="night" column={false} className="moon-what">
      <SectionHead id={id} eyebrow={<span lang="hi" className="moon-what__asks">{words.hindi}</span>} title={words.heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div ref={room} className="moon-what__room">
        <NightPainting className="moon-what__clouds" backdrop={LIT_CLOUDS} />
        <MoonSky className="moon-what__sky" clouds={NIGHT_CLOUDS} way={rise} places={places} reached={arrived ? 1 : 0} isStill={still} unseen />
        {/* The same clouds once more, before the moon: it stands behind the nearest of them */}
        <NightPainting className="moon-what__clouds moon-what__clouds--before" backdrop={LIT_CLOUDS} />
        <MoonPlace ref={(el) => (places.current[0] = el)} still={MOONS.full} />
      </div>
      <div className="moon-what__lead moon-letter">
        <p className="moon-hindi t-statement-m" lang="hi">{words.lead.hindi}</p>
        <p className="moon-what__says t-body">{words.lead.english}</p>
      </div>
      <figure className="moon-what__vow moon-letter">
        <blockquote>
          {words.vow.map(({ hindi, english }) => (
            <div key={english} className="moon-what__line">
              <p className="moon-what__hindi moon-hindi t-statement-l" lang="hi">{hindi}</p>
              <p className="moon-what__english t-highlight">{english}</p>
            </div>
          ))}
        </blockquote>
        <figcaption className="moon-what__by t-author">{by}</figcaption>
      </figure>
    </Section>
  );
}
