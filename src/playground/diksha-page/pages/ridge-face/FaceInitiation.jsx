import { LampVoice } from '#sections/Prose/LampVoice.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/Prose/prose-shrine.css';
import '#sections/parts/section-text.css';
import '../../given/parts/dk-initiation.css';
import { FaceOverRange } from './FaceOverRange.jsx';
import './face-initiation.css';

/**
 * "The Sacred Initiation" in the order of "What is Diksha?": the heading, the sky over the mountains (FaceOverRange), and the words at their foot; then the lamp and the rebirth,
 * as DkInitiation's shrine has them.
 *
 * words: words.initiation;  range, lit: as FaceOverRange takes them
 */
export function FaceInitiation({ words, range, lit }) {
  const { heading, paragraphs, rebirth } = words;
  const voice = { text: [rebirth.lead, ...rebirth.lines].join('\n'), name: rebirth.by.replace(/^[–—-]\s*/, ''), accent: rebirth.lines };
  return (
    <div className="dk-initiation__shrine dk-initiation__night">
      <Section id="initiation" surface="night" column={false} className="prose-shrine prose-shrine--wide face-initiation">
        <SectionHead className="prose-shrine__head" id="initiation" title={heading} align="center" mark={<TitleMark name="rule-m" />} />
        <FaceOverRange range={range} lit={lit} />
        <div className="prose-shrine__body section-text">
          {paragraphs.map((text) => (
            <p key={text} className="t-body">{text}</p>
          ))}
        </div>
        <LampVoice className="prose-shrine__voice" quote={voice} emblem="diya-ink" />
      </Section>
    </div>
  );
}
