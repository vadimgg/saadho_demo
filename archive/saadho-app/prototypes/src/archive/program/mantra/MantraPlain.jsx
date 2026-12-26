import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './mantra-plain.css';

/**
 * The mantra, plain: what its name means word by word, the five syllables each over its
 * element, then the Om and what the practice is. A syllable's `emblem` is not drawn yet; the
 * variants that draw brush emblems will.
 */
export function MantraPlain({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      {terms?.length > 0 && (
        <dl className="mantra-plain__terms">
          {terms.map((t) => (
            <div key={t.word} className="mantra-plain__term">
              <dt className="t-statement-s">{t.word}</dt>
              <dd className="t-body">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {intro && <p className="mantra-plain__intro t-body"><Lines value={intro} /></p>}
      <ol className="mantra-plain__syllables">
        {syllables.map((s, i) => (
          <li key={i} className="mantra-plain__syllable">
            <span className="mantra-plain__sound t-statement-m">{s.sound}</span>
            {s.element && <span className="mantra-plain__element t-label">{s.element}</span>}
          </li>
        ))}
      </ol>
      {bridge && <p className="mantra-plain__bridge t-body">{bridge}</p>}
      {om && (
        <div className="mantra-plain__om">
          <p className="mantra-plain__om-sound t-statement-l">{om.sound}</p>
          <p className="t-body">{om.text}</p>
        </div>
      )}
      {body?.length > 0 && (
        <div className="mantra-plain__body">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
    </Section>
  );
}
