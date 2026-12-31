import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/parts/section-text.css';
import './line-welcome.css';

/** The welcome: a short letter on the paper. What calls is in the serif, and the last line in the clay. */
export function LineWelcome({ heading, call, text, blessing }) {
  return (
    <Section id="welcome" column={false} className="line-welcome">
      <SectionHead id="welcome" title={heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="line-welcome__letter section-text">
        <p className="line-welcome__call t-statement-m">{call}</p>
        <p className="t-body">{text}</p>
        <p className="line-welcome__blessing t-highlight">{blessing}</p>
      </div>
    </Section>
  );
}
