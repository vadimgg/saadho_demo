import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './flow-plain.css';

/**
 * Flow, plain: the order of an event as a numbered list, each moment's name over its words
 * (and its time, where the content gives one), then the closing line. Every variant of `flow`
 * takes these props (see FlowSection in pages/program/programContent.js).
 */
export function FlowPlain({ id, eyebrow, title, intro, moments, coda }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ol className="flow-plain__moments">
        {moments.map((m, i) => (
          <li key={i} className="flow-plain__moment">
            {m.time && <span className="flow-plain__time t-label">{m.time}</span>}
            <h3 className="flow-plain__name t-statement-m">{m.name}</h3>
            {m.text && <p className="flow-plain__text t-body">{m.text}</p>}
          </li>
        ))}
      </ol>
      {coda && <p className="flow-plain__coda t-statement-s">{coda}</p>}
    </Section>
  );
}
