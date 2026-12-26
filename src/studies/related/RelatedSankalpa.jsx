import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-sankalpa.css';

/**
 * Related as a sankalpa, the resolve a sadhak makes before a practice: one centred passage on
 * the paper, unboxed, set in type alone, so after the paintings of the night it reads as a
 * breath. The head and its opening lines; then the tripundra, Shiva's mark, painted on in the
 * clay as it comes into view; under it the line that stands out, set as the resolve itself in
 * the serif's voice, in the clay; the paragraphs under that as its quiet gloss. Last, the page
 * it points to as one quiet link: its name in the serif, then its line and the link's words
 * with the brush arrow, which leans on as the link is hovered or focused. The page's
 * photograph is left out: the words already name it.
 *
 * The mark is painted on once, on the way down: passed unseen (a jump, the page opened below
 * it) it simply stands (useArrival, data-arrived="still"). Without the line or the paragraphs,
 * the mark leads straight to the page. Same props as the kind's content
 * (src/sections/Related/related.js, `read`).
 */
export function RelatedSankalpa({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const markRef = useRef(null);
  const painted = useArrival(markRef, 1);
  return (
    <Section id={id} column={false} className="related-sankalpa">
      <div className="related-sankalpa__passage">
        <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} align="center" className="related-sankalpa__head" />
        <div ref={markRef} className="related-sankalpa__mark" aria-hidden="true" data-arrived={painted.still ? 'still' : undefined}>
          <Ornament className="related-sankalpa__tripundra" name="tripundra" drawn={painted.arrived} />
        </div>
        {note && <p className="related-sankalpa__resolve t-statement-m">{note}</p>}
        {body?.length > 0 && (
          <div className="related-sankalpa__body">
            {body.map((p, i) => (
              <p key={i} className="t-body">
                {p}
              </p>
            ))}
          </div>
        )}
        <a className="related-sankalpa__page" href={page.href}>
          <span className="related-sankalpa__name t-statement-s">{page.title}</span>
          <span className="related-sankalpa__line">
            {page.text && <span className="related-sankalpa__text t-meta">{page.text}</span>}
            <span className="related-sankalpa__link t-meta t-strong">
              {page.label} <ArrowIcon className="icon-arrow--sm" />
            </span>
          </span>
        </a>
      </div>
    </Section>
  );
}
