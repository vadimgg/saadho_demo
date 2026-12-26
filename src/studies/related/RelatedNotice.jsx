import { cx } from '#lib/cx.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import './related-notice.css';

/**
 * Related as a notice: a practical word before coming, held in one flat card on the sand, so
 * after the poem above it reads as what to do rather than what to feel. At the card's head the
 * small label, and the line that stands out set as a clay tag beside it (where both fit; under
 * it where not); then the title, its opening lines and the paragraphs. At its foot, a lighter
 * row that is one link to the page it points to: the page's photograph in a small circle,
 * blooming from black and white into colour as it comes into view (BloomPhoto), its name in
 * the serif, its line, and the link's words with the brush arrow, which leans on as the row is
 * hovered or focused.
 *
 * One column in the card on a phone; with room (a container query) a measured card, the title
 * on one side and the words on the other, the link's row across both, its words on its far
 * edge. Without a photograph the row is its words; without the label or the line, the head is
 * what is left of it, or nothing. Same props as the kind's content
 * (src/sections/Related/related.js, `read`).
 */
export function RelatedNotice({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  return (
    <Section id={id} column={false} className="related-notice">
      <div className="related-notice__frame">
        <div className="related-notice__card">
          {(eyebrow || note) && (
            <div className="related-notice__top">
              {eyebrow && <p className="related-notice__eyebrow t-label">{eyebrow}</p>}
              {note && <p className="related-notice__tag t-meta t-strong">{note}</p>}
            </div>
          )}
          <SectionHead className="related-notice__head" id={id} title={title} titleEm={titleEm} />
          {(lede || body?.length > 0) && (
            <div className="related-notice__words">
              {lede && <SectionIntro className="related-notice__lede" intro={lede} />}
              {body?.length > 0 && (
                <div className="related-notice__body">
                  {body.map((p, i) => (
                    <p key={i} className="t-body">
                      {p}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
          <a className={cx('related-notice__page', page.photo && 'related-notice__page--photo')} href={page.href}>
            {/* The row's words already name the page, so its photo would only repeat them in the
                link's name: here it is decorative */}
            {page.photo && <BloomPhoto className="related-notice__portrait" photo={page.photo} decorative inView />}
            <span className="related-notice__about">
              <span className="related-notice__name t-statement-s">{page.title}</span>
              {page.text && <span className="related-notice__text t-meta">{page.text}</span>}
            </span>
            <span className="related-notice__link t-meta t-strong">
              {page.label} <ArrowIcon className="icon-arrow--sm related-notice__arrow" />
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
