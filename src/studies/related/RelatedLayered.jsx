import { cx } from '#lib/cx.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-layered.css';

/**
 * Related, layered: the page's photograph as a plate on the paper, and over its edge a sheet
 * laid on it holding the whole passage, so the section is two planes, one in front of the
 * other, as a calm hotel lays its words on a card over its picture. On the sheet: the head and
 * its opening lines, the line that stands out in the clay of the page's labels, the paragraphs,
 * and at its foot, after a little more room, the page it points to as one link: its name in the
 * serif, its line, and the link's words with the brush arrow, which leans on as it is hovered or
 * focused, the clay deepening.
 *
 * With room (a container query) the photograph stands on the far side and the sheet comes in
 * from the near one over its edge, the two as tall as each other and the sheet a step lower,
 * so it passes below the photograph by as much as the photograph rises above it; on a phone
 * the photograph runs across above and the sheet is laid over its foot, a little in from its
 * sides. The photograph is the page's own picture, not part of the link, so it keeps
 * its alt text; it opens in black and white and blooms into colour as it comes into view
 * (BloomPhoto). Without it the sheet stands alone, measured and centred. Same props as the
 * kind's content (src/sections/Related/related.js, `read`).
 */
export function RelatedLayered({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  return (
    <Section id={id} column={false} className="related-layered">
      <div className="related-layered__frame">
        <div className={cx('related-layered__spread', page.photo && 'related-layered__spread--photo')}>
          {page.photo && <BloomPhoto className="related-layered__photo" photo={page.photo} inView />}
          <div className="related-layered__sheet">
            <SectionHead className="related-layered__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
            {note && <p className="related-layered__note t-label">{note}</p>}
            {body?.length > 0 && (
              <div className="related-layered__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
            <a className="related-layered__page" href={page.href}>
              <span className="related-layered__name t-statement-m">{page.title}</span>
              {page.text && <span className="related-layered__text t-meta">{page.text}</span>}
              <span className="related-layered__link t-meta t-strong">
                {page.label} <ArrowIcon className="icon-arrow--sm related-layered__arrow" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
