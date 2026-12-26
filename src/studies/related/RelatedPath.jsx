import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-path.css';

/**
 * Related, as a path to another page: the words, then the page they point to as a quiet card,
 * as a journal ends an article on the one it leads to. The words: the head and its opening
 * lines, the line that stands out in the clay of the page's labels, and the paragraphs. The
 * card is one link: the page's photograph printed onto the card and blooming from black and
 * white into colour as it comes into view (BloomPhoto), its title in the serif, its line, and
 * the link's words with the brush arrow, which leans on as the card is hovered or focused.
 * Under each other and centred on a phone; side by side with room (a container query), the
 * words from one edge beside the card. Without a photograph the card is its words. Same
 * props as the kind's content (src/sections/Related/related.js, `read`).
 */
export function RelatedPath({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  return (
    <Section id={id} column={false} className="related-path">
      <div className="related-path__frame">
        <div className="related-path__spread">
          <div className="related-path__words">
            <SectionHead className="related-path__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
            {note && <p className="related-path__note t-label">{note}</p>}
            {body?.length > 0 && (
              <div className="related-path__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>
          <a className="related-path__card" href={page.href}>
            {/* The card's words already name the page, so its photo would only repeat them in the
                link's name: here it is decorative */}
            {page.photo && <BloomPhoto className="related-path__photo" photo={page.photo} decorative inView />}
            <span className="related-path__about">
              <span className="related-path__title t-heading">{page.title}</span>
              {page.text && <span className="related-path__text t-body-s">{page.text}</span>}
              <span className="related-path__link t-meta t-strong">
                {page.label} <ArrowIcon className="icon-arrow--sm" />
              </span>
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
