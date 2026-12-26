import { RichText } from '../../../components/RichText.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './faq-plain.css';

/** Questions, plain: each a native disclosure, so it works by keyboard and without script. */
export function FaqPlain({ id, eyebrow, title, items }) {
  return (
    <Section id={id} surface="sand">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div className="faq-plain__items">
        {items.map((item, i) => (
          <details key={i} className="faq-plain__item">
            <summary className="faq-plain__q t-statement-xs">{item.q}</summary>
            <p className="faq-plain__a t-body">
              <RichText value={item.a} />
            </p>
          </details>
        ))}
      </div>
    </Section>
  );
}
