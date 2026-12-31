import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './vow-ask.css';

/** The question, by night, and the line that ends in a colon: what is declared stands right under it (VowDeclaration). */
export function VowAsk({ heading, hindi, lead }) {
  return (
    <Section id="what" surface="night" column={false} className="vow-ask">
      <SectionHead id="what" eyebrow={<span lang="hi">{hindi}</span>} title={heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="vow-ask__lead">
        <p className="vow-ask__hindi t-statement-l" lang="hi">
          {lead.hindi}
        </p>
        <p className="t-lede">{lead.english}</p>
      </div>
    </Section>
  );
}
