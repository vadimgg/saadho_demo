import { cx } from '#lib/cx.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-diptych.css';

/**
 * Related as a diptych: the head centred, then the page it points to as one card in two
 * leaves, as a calm shop sets a feature apart: on one leaf its photograph, printed to the
 * card's edges with no margin round it, on the other its words on the lighter sheet. There, as
 * a journey's log heads a stage with what it asks, the line that stands out comes first, a
 * status in the clay capitals of a label after a dab of the brush; then the page's name in the
 * serif, its line, and at the leaf's foot the link's words with the brush arrow. Under the
 * card, the paragraphs, a quiet word after it.
 *
 * The link is the link's words, its reach stretched over the whole card, so the card answers
 * the pointer anywhere while a reader hears the page's name as the card's heading and the
 * link by its own words. Hovered or focused, the card lifts by its shadow and the arrow leans
 * on. The photograph opens in black and white and blooms into colour as it comes into view
 * (BloomPhoto), and takes the content's narrow framing (positionNarrow), as its leaf is never
 * wider than it is tall by much.
 *
 * The leaves stay side by side from a phone up (a container query): the photograph a narrower
 * strip beside the words on a phone, the two halves alike with room. On the narrowest, the
 * photograph lies over the words. Without a photograph the card is its words; without the
 * line, the card opens on the page's name. Same props as the kind's content
 * (src/sections/Related/related.js, `read`).
 */
export function RelatedDiptych({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const photo = page.photo && { ...page.photo, position: page.photo.positionNarrow ?? page.photo.position };
  return (
    <Section id={id} column={false} className="related-diptych">
      <div className="related-diptych__frame">
        <SectionHead className="related-diptych__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} align="center" />
        <div className={cx('related-diptych__card', photo && 'related-diptych__card--photo')}>
          <div className="related-diptych__leaf">
            {note && (
              <p className="related-diptych__status t-label">
                <Ornament className="related-diptych__dab" name="dot" />
                {note}
              </p>
            )}
            <h3 className="related-diptych__title t-heading">{page.title}</h3>
            {page.text && <p className="related-diptych__text t-meta">{page.text}</p>}
            <a className="related-diptych__link t-meta t-strong" href={page.href}>
              {page.label} <ArrowIcon className="icon-arrow--sm related-diptych__arrow" />
            </a>
          </div>
          {/* The leaf beside it names the page, so the photo only illustrates it: decorative */}
          {photo && <BloomPhoto className="related-diptych__photo" photo={photo} decorative inView />}
        </div>
        {body?.length > 0 && (
          <div className="related-diptych__body">
            {body.map((p, i) => (
              <p key={i} className="t-body">
                {p}
              </p>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
