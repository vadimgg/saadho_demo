import { Photo } from '../../../components/Photo.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './related-plain.css';

/**
 * Related, plain: a passage that points to another page: the head and its opening lines, the
 * line that stands out, the paragraphs, then a card for the page (its photo, title and a line)
 * that is the link. Every variant of `related` takes these props (see RelatedSection in
 * pages/program/programContent.js).
 */
export function RelatedPlain({ id, eyebrow, title, lede, body, note, page }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={lede} align="center" />
      {note && <p className="related-plain__note t-label">{note}</p>}
      {body?.length > 0 && (
        <div className="related-plain__body">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
      <a className="related-plain__card" href={page.href}>
        {page.photo && (
          <span className="related-plain__photo">
            <Photo photo={page.photo} />
          </span>
        )}
        <span className="related-plain__words">
          <span className="related-plain__title t-heading">{page.title}</span>
          {page.text && <span className="related-plain__text t-body-s">{page.text}</span>}
          <span className="related-plain__link t-meta t-strong">
            {page.label} <ArrowIcon className="icon-arrow--sm" />
          </span>
        </span>
      </a>
    </Section>
  );
}
