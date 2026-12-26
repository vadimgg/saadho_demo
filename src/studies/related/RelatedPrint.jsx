import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-print.css';

/**
 * Related as a print: the path to another page with the card taken away. The words, then the
 * page they point to, its photograph printed straight onto the paper (BloomPhoto: the page's
 * cream shows through its whites) at the size of a small print in a book, its edges softened
 * into the paper rather than cut, with no sheet, line or shadow round it; under it, as a
 * caption, the page's name in the serif, its line and the link's words with the brush arrow.
 * The photograph and its caption are one link, the arrow leaning on as it is hovered or
 * focused. Under each other and centred on a phone; side by side with room (a container
 * query), the words from one edge beside the print.
 *
 * The photograph is framed upright, so it takes the content's narrow framing (positionNarrow)
 * where it has one. It opens in black and white and blooms into colour as it comes into
 * view, once, on the way down: passed unseen (a jump, the page opened below it) it is simply
 * there in colour (useArrival, data-arrived="still"). Without a photograph the caption stands
 * alone. Same props as the kind's content (src/sections/Related/related.js, `read`).
 */
export function RelatedPrint({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const printRef = useRef(null);
  const printed = useArrival(printRef);
  const photo = page.photo && { ...page.photo, position: page.photo.positionNarrow ?? page.photo.position };
  return (
    <Section id={id} column={false} className="related-print">
      <div className="related-print__frame">
        <div className="related-print__spread">
          <div className="related-print__words">
            <SectionHead className="related-print__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
            {note && <p className="related-print__note t-label">{note}</p>}
            {body?.length > 0 && (
              <div className="related-print__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>
          <a className="related-print__page" href={page.href}>
            {photo && (
              // The caption already names the page, so the photograph would only repeat it in the
              // link's name: here it is decorative
              <div ref={printRef} className="related-print__print" data-arrived={printed.still ? 'still' : undefined}>
                <BloomPhoto className="related-print__photo" photo={photo} shown={printed.arrived} decorative fetchPriority="low" />
              </div>
            )}
            <span className="related-print__name t-heading">{page.title}</span>
            {page.text && <span className="related-print__text t-meta">{page.text}</span>}
            <span className="related-print__link t-meta t-strong">
              {page.label} <ArrowIcon className="icon-arrow--sm" />
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
