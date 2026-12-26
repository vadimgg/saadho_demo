import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { FaqItem } from './FaqItem.jsx';
import './faq-accordion.css';

/**
 * The questions as a centred accordion on the sand, a quieter band between the schedule and
 * the closing call on the paper. Each question in the light serif between hairlines (as the
 * schedule's rows are), its answer unfolding beneath it (FaqItem). The first answer starts
 * open, so the section never reads as a closed wall and shows at once that a question opens.
 * Several may be open together: opening one never folds another, so nothing above the
 * question just tapped moves under the reader's finger. Same props as FaqPlain. The default
 * design of `faq`.
 */
export function FaqAccordion({ id, eyebrow, title, items }) {
  return (
    <Section id={id} surface="sand" className="faq-accordion">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <ul className="faq-accordion__items">
        {items.map((item, i) => (
          <li key={i}>
            <FaqItem item={item} defaultOpen={i === 0} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
