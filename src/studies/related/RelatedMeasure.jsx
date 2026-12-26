import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-measure.css';

// A name that opens with a figure, its length ("42 Day Panchakshari Naad Sadhana"): the figure,
// and the rest of the name
const LEADING_FIGURE = /^(\d[\d.,]*)\s+(\S.*)$/;

/**
 * Related as a measure: the path to another page told by how long it is, in type alone. The
 * words, then the page they point to with no photograph: where its name opens with a figure,
 * the figure is set as large as the hero's title, in the clay, and the rest of the name runs
 * on beside it in the serif, so the name still reads as one ("42 Day Panchakshari Naad
 * Sadhana"): on a phone the figure is its first word, raised on its first line; with room it
 * stands beside the name as a book's drop numeral, the name's last line on its foot. Under
 * it the page's line and the link's words with the brush arrow. A name with no figure is set
 * whole. Nothing is added to the content: the figure is the name's own. The name, its line
 * and the link's words are one link, the arrow leaning on as it is hovered or focused.
 * Under each other and centred on a phone; side by side with room (a container query).
 *
 * The figure is first a faint impression and inks in as it comes into view: a change of light,
 * so it stays under reduced motion. Once, on the way down: passed unseen (a jump, the page
 * opened below it) it is simply inked (useArrival, data-arrived="still"). Same props as the
 * kind's content (src/sections/Related/related.js, `read`).
 */
export function RelatedMeasure({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const figureRef = useRef(null);
  const inked = useArrival(figureRef, 1);
  const [, figure, rest] = LEADING_FIGURE.exec(page.title) ?? [];
  return (
    <Section id={id} column={false} className="related-measure">
      <div className="related-measure__frame">
        <div className="related-measure__spread">
          <div className="related-measure__words">
            <SectionHead className="related-measure__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
            {note && <p className="related-measure__note t-label">{note}</p>}
            {body?.length > 0 && (
              <div className="related-measure__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>
          <a className="related-measure__page" href={page.href}>
            {figure ? (
              <span className="related-measure__title">
                <span
                  ref={figureRef}
                  className={cx('related-measure__figure t-display', inked.arrived && 'is-inked')}
                  data-arrived={inked.still ? 'still' : undefined}
                >
                  {figure}
                </span>{' '}
                <span className="related-measure__name t-heading">{rest}</span>
              </span>
            ) : (
              <span className="related-measure__name t-heading">{page.title}</span>
            )}
            {page.text && <span className="related-measure__text t-meta">{page.text}</span>}
            <span className="related-measure__link t-meta t-strong">
              {page.label} <ArrowIcon className="icon-arrow--sm" />
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
