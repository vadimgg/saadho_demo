import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './verse-plain.css';

/**
 * Verse, plain: a poem, centred, one line to a row, signed with its author's name. Every
 * variant of `verse` takes these props (see VerseSection in pages/program/programContent.js).
 */
export function VersePlain({ id, eyebrow, title, lines, name }) {
  return (
    <Section id={id} surface="sand">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div className="verse-plain__lines">
        {lines.map((line, i) => (
          <p key={i} className="verse-plain__line t-statement-m">
            {line}
          </p>
        ))}
      </div>
      {name && <p className="verse-plain__name t-label">{name}</p>}
    </Section>
  );
}
