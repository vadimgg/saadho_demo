import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './moon-welcome.css';

/** The welcome: a short letter on paper. */
export function MoonWelcome({ id, words }) {
  return (
    <Section id={id} column={false}>
      <SectionHead id={id} title={words.heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="moon-letter">
        <p className="moon-welcome__call t-highlight-l">{words.call}</p>
        <p className="moon-welcome__text t-body">{words.text}</p>
        <p className="moon-welcome__blessing t-highlight-l">{words.blessing}</p>
      </div>
    </Section>
  );
}
