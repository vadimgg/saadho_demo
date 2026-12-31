import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './vow-welcome.css';

/** The welcome as a letter: its greeting at the left, its words at the right. */
export function VowWelcome({ heading, call, text, blessing }) {
  return (
    <Section id="welcome" column={false} className="vow-welcome">
      <div className="vow-halves">
        <SectionHead id="welcome" title={heading} className="vow-welcome__head" />
        <div className="vow-welcome__letter">
          <p className="t-highlight">{call}</p>
          <p className="vow-welcome__text t-body">{text}</p>
          <p className="vow-welcome__blessing t-highlight">{blessing}</p>
        </div>
      </div>
    </Section>
  );
}
