import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './steps-plain.css';

/** Steps, plain: each one's number and title over its words, then the call and a note. */
export function StepsPlain({ id, eyebrow, title, intro, steps, cta, note }) {
  return (
    <Section id={id} surface="sand">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ol className="steps-plain__steps">
        {steps.map((s, i) => (
          <li key={i} className="steps-plain__step">
            <span className="steps-plain__number t-label" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="steps-plain__title t-statement-m">{s.title}</h3>
            {s.text && <p className="steps-plain__text t-body">{s.text}</p>}
          </li>
        ))}
      </ol>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-plain__note t-body-s">{note}</p>}
    </Section>
  );
}
