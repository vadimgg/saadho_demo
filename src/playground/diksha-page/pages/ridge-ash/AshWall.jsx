import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { AshMoon } from './AshMoon.jsx';
import './ash-wall.css';

/**
 * "What is Diksha?" before a dark stone wall: a full moon is rubbed on it in ash; three fingers go through it, and what they leave stands over the vow as its heading, as wide as the two
 * tongues under it. The Hindi stands under the moon, the English under the stone that is still free.
 *
 * words: words.what. The name (`by`) isn't shown, as the owner asked
 */
export function AshWall({ words }) {
  const { heading, hindi, lead, vow } = words;
  return (
    <Section id="what" surface="night" column={false} className="ash-wall">
      <SectionHead
        id="what"
        className="ash-wall__head"
        eyebrow={<span lang="hi" className="ash-wall__asks">{hindi}</span>}
        title={heading}
        align="center"
        mark={<TitleMark name="rule-m" />}
      />
      <AshMoon />
      <div className="ash-wall__words">
        <div className="ash-wall__tongue" lang="hi">
          <p className="ash-wall__hindi t-statement-m">{lead.hindi}</p>
          {vow.map(({ hindi: said }) => (
            <p key={said} className="ash-wall__hindi ash-wall__hindi--said t-statement-m">{said}</p>
          ))}
        </div>
        <div className="ash-wall__tongue">
          <p className="ash-wall__lead t-body">{lead.english}</p>
          {vow.map(({ english }) => (
            <p key={english} className="t-statement-m">{english}</p>
          ))}
        </div>
      </div>
    </Section>
  );
}
