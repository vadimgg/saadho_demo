import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import './dk-know.css';

/**
 * "Important to Know": the three facts of the first screen with their sentences, in a row, and the link to the Mahashivratri page under them.
 *
 * words:   words.know
 * surface: 'night' (default), 'sand' or 'paper': the ground it stands on
 */
export function DkKnow({ words, surface = 'night' }) {
  const { heading, items, link } = words;
  return (
    <Section id="know" surface={surface} column={false} className="dk-know">
      <SectionHead id="know" title={heading} titleSize="small" align="center" />
      <ul className="dk-know__facts">
        {items.map(({ title, text }) => (
          <li key={title}>
            <h3 className="dk-know__name section-item__name t-heading">{title}</h3>
            <p className="section-item__words t-body">{text}</p>
          </li>
        ))}
      </ul>
      <p className="dk-know__more">
        <MoreLink label={link.label} href={link.href} />
      </p>
    </Section>
  );
}
