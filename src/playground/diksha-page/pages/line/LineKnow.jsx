import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/parts/section-item.css';
import './line-know.css';

/** Important to know: when, where and how, in three short columns on the sand, and the way to Mahashivratri. */
export function LineKnow({ heading, items, link }) {
  return (
    <Section id="know" surface="sand" column={false} className="line-know">
      <SectionHead id="know" title={heading} align="center" mark={<TitleMark name="rule-m" />} />
      <ul className="line-know__items">
        {items.map(({ title, text }) => (
          <li key={title} className="line-know__item">
            <h3 className="section-item__name t-heading-l">{title}</h3>
            <p className="section-item__words t-body">{text}</p>
          </li>
        ))}
      </ul>
      <MoreLink className="line-know__link" label={link.label} href={link.href} />
    </Section>
  );
}
