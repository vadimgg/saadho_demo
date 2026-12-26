import { Quote } from '../../../components/Quote.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './prose-plain.css';

/**
 * Prose, plain: the head and its opening line, a voice, paragraphs and a closing line, in one
 * column on the paper. Every variant of `prose` takes these props (see ProseSection in
 * pages/program/programContent.js).
 */
export function ProsePlain({ id, eyebrow, title, lede, quote, body, coda }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={lede} align="center" />
      {quote && <Quote className="prose-plain__quote" quote={quote.text} name={quote.name} marks />}
      {body?.length > 0 && (
        <div className="prose-plain__body">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
      {coda && <p className="prose-plain__coda t-statement-s">{coda}</p>}
    </Section>
  );
}
