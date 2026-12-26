import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { useInView } from '#lib/hooks.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Lines } from '#sections/parts/Lines.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-sheet.css';

/** The gold stroke under the title, as Why this Night's (ProseShrine), drawn once it is fully in
    view. Decorative. */
function Rule() {
  const ref = useRef(null);
  const drawn = useInView(ref, 1);
  return (
    <div ref={ref} className="related-sheet__rule" aria-hidden="true">
      <Ornament name="rule-m" drawn={drawn} />
    </div>
  );
}

/**
 * Related, the page it points to as a sheet laid on the page (as the retreat's preparation is
 * set on the site's own pages): the head centred, the gold stroke under the title, then one
 * soft sheet holding the page's photograph on one side and its words on the other. The words:
 * the line that stands out as a small tag with a clay dot, the page's name, its line, the
 * opening lines (`lede`), the paragraphs in the strong weight, and the link as a quiet line with
 * the brush arrow (MoreLink). Under each other on a phone, the photograph first; side by side with
 * room (a container query). Without a photograph the sheet is its words. Same props as the
 * kind's typedef (pages/program/programContent.js).
 */
export function RelatedSheet({ id, eyebrow, title, lede, body, note, page }) {
  return (
    <Section id={id} column={false} className="related-sheet">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleSize="small" align="center" mark={<Rule />} className="related-sheet__head" />
      <div className="related-sheet__frame">
        <div className="related-sheet__sheet">
          {page.photo && (
            <div className="related-sheet__plate">
              <BloomPhoto className="related-sheet__photo" photo={page.photo} decorative inView />
            </div>
          )}
          <div className="related-sheet__words">
            {note && (
              <p className="related-sheet__tag t-label">
                <span className="related-sheet__tag-dot" aria-hidden="true" />
                {note}
              </p>
            )}
            <h3 className="related-sheet__name t-heading-l">{page.title}</h3>
            {page.text && <p className="related-sheet__text t-body">{page.text}</p>}
            {lede && (
              <p className="related-sheet__lede t-body">
                <Lines value={lede} />
              </p>
            )}
            {body?.map((p, i) => (
              <p key={i} className="related-sheet__body t-body t-strong">
                {p}
              </p>
            ))}
            <MoreLink label={page.label} href={page.href} className="related-sheet__link" />
          </div>
        </div>
      </div>
    </Section>
  );
}

export default island(RelatedSheet);
