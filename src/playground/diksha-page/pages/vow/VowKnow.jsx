import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './vow-know.css';

/** The three facts of the first screen again, each with its sentence, on the night the photograph has run out into. */
export function VowKnow({ heading, items, link }) {
  return (
    <Section id="know" surface="night" column={false} className="vow-know">
      <SectionHead id="know" title={heading} titleSize="small" align="center" />
      <ul className="vow-know__facts">
        {items.map(({ title, text }) => (
          <li key={title}>
            <h3 className="vow-know__name t-heading">{title}</h3>
            <p className="vow-know__words t-body">{text}</p>
          </li>
        ))}
      </ul>
      <p className="vow-know__more">
        <MoreLink label={link.label} href={link.href} />
      </p>
    </Section>
  );
}
