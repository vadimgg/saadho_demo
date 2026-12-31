import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './hand-welcome.css';

/** The welcome: a short letter on the paper. Its first sentence and its last are spoken, in the serif; what stands between them is read. */
export function HandWelcome({ words }) {
  return (
    <Section id="welcome" className="hand-welcome">
      <SectionHead id="welcome" title={words.heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="hand-welcome__letter">
        <p className="hand-welcome__call t-highlight-l">{words.call}</p>
        <p className="hand-welcome__text t-body">{words.text}</p>
        <p className="hand-welcome__blessing t-highlight-l">{words.blessing}</p>
      </div>
    </Section>
  );
}
