import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './process-plain.css';

/**
 * Process, plain: the steps one under another in the order they are taken, each with its label
 * over its title and words, then the call and a note. Every variant of `process` takes these
 * props (see ProcessSection in pages/program/programContent.js).
 */
export function ProcessPlain({ id, eyebrow, title, intro, steps, cta, note }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ol className="process-plain__steps">
        {steps.map((s, i) => (
          <li key={i} className="process-plain__step">
            {s.label && <span className="process-plain__label t-label">{s.label}</span>}
            <h3 className="process-plain__title t-heading">{s.title}</h3>
            {s.text && <p className="process-plain__text t-body">{s.text}</p>}
          </li>
        ))}
      </ol>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-plain__note t-body-s">{note}</p>}
    </Section>
  );
}
