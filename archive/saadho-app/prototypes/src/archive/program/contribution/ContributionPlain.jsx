import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './contribution-plain.css';

/**
 * Contribution, plain: what taking part asks, centred: each amount large in the serif with
 * whom it is for under it, then the lines, the call and a quiet note. Every variant of
 * `contribution` takes these props (see ContributionSection in pages/program/programContent.js).
 */
export function ContributionPlain({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <dl className="contribution-plain__amounts">
        {amounts.map((a, i) => (
          <div key={i} className="contribution-plain__amount">
            <dd className="contribution-plain__value t-statement-l">{a.value}</dd>
            <dt className="contribution-plain__label t-label">{a.label}</dt>
          </div>
        ))}
      </dl>
      {lines?.length > 0 && (
        <div className="contribution-plain__lines">
          {lines.map((line, i) => (
            <p key={i} className="t-body">
              {line}
            </p>
          ))}
        </div>
      )}
      {cta && <SectionCta cta={cta} />}
      {note && <p className="contribution-plain__note t-body-s">{note}</p>}
    </Section>
  );
}
