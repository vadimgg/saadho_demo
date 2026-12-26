import { cx } from '#lib/cx.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-pane.css';

/**
 * Related, the page it points to as a card that is its photograph: the words, then the card,
 * upright as a portrait is, the photograph filling it to its rounded edges, and at its foot a
 * pane of the header's milky glass laid over the picture, holding the page's name in the serif,
 * its line and the link's words with the brush arrow (as a retreat or a programme is offered
 * on a calm site, the picture the card and its caption on a tray over it). The words: the head
 * and its opening lines, the line that stands out in the clay of the page's labels, and the
 * paragraphs. The card is one link. Hovered or focused, the photograph draws a little nearer
 * (only with motion), the pane brightens, the card lifts by its shadow and the arrow leans on.
 *
 * The photograph opens in black and white and blooms into colour as it comes into view
 * (BloomPhoto), framed upright, so it takes the content's narrow framing (positionNarrow) where
 * it has one. The card keeps its portrait's shape and grows with long words rather than cut
 * them. Without a photograph the card is its words on the sheet. Under each other and centred
 * on a phone; side by side with room (a container query), the words from one edge, the card on
 * the other. Same props as the kind's content (src/sections/Related/related.js, `read`).
 */
export function RelatedPane({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const photo = page.photo && { ...page.photo, position: page.photo.positionNarrow ?? page.photo.position };
  return (
    <Section id={id} column={false} className="related-pane">
      <div className="related-pane__frame">
        <div className="related-pane__spread">
          <div className="related-pane__words">
            <SectionHead className="related-pane__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
            {note && <p className="related-pane__note t-label">{note}</p>}
            {body?.length > 0 && (
              <div className="related-pane__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>
          <a className={cx('related-pane__card', photo && 'related-pane__card--photo')} href={page.href}>
            {/* The pane's words already name the page, so its photo would only repeat them in the
                link's name: here it is decorative */}
            {photo && (
              <span className="related-pane__plate">
                <BloomPhoto className="related-pane__photo" photo={photo} decorative inView />
              </span>
            )}
            <span className="related-pane__pane">
              <span className="related-pane__title t-heading">{page.title}</span>
              {page.text && <span className="related-pane__text t-meta">{page.text}</span>}
              <span className="related-pane__link t-meta t-strong">
                {page.label} <ArrowIcon className="icon-arrow--sm related-pane__arrow" />
              </span>
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
