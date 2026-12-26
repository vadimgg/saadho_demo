import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-portrait.css';

/**
 * Related as a portrait: the page it points to led by its photograph, large and unframed, so
 * a run of quiet paper sections has one photograph to rest on, and off the centre the
 * sections around it keep. On a laptop the photograph stands on one side, from the section's
 * top to its foot and out to the screen's edge, its inner edge dissolving into the paper; the
 * words on the other side from one edge: the head and its opening lines, the line that stands
 * out in the clay of the page's labels, the paragraphs, and under them the page as one link,
 * its name in the serif, its line and the link's words with the brush arrow, which leans on as
 * it is hovered or focused. On a phone the photograph runs from edge to edge above the words,
 * its foot dissolving into the paper.
 *
 * The photograph takes the content's framing for its shape: its upright one (positionNarrow)
 * where it stands beside the words, its own (position) where it lies across a phone. It opens
 * in black and white and blooms into colour as it comes into view, once, on the way down:
 * passed unseen (a jump, the page opened below it) it is simply there in colour (useArrival,
 * data-arrived="still"). It is the page's own picture and not part of the link, so it keeps
 * its alt text. Without it the words stand alone from the same edge. Same props as the kind's
 * content (src/sections/Related/related.js, `read`).
 */
export function RelatedPortrait({ id, eyebrow, title, titleEm, lede, body, note, page }) {
  const photoRef = useRef(null);
  const shown = useArrival(photoRef, 0.2);
  const { photo } = page;
  return (
    <Section id={id} column={false} className={cx('related-portrait', photo && 'related-portrait--photo')}>
      {photo && (
        <div
          ref={photoRef}
          className="related-portrait__frame"
          style={{ '--pos-across': photo.position, '--pos-upright': photo.positionNarrow ?? photo.position }}
          data-arrived={shown.still ? 'still' : undefined}
        >
          {/* BloomPhoto sets its framing inline, so it reads the one related-portrait.css picked
              for this shape */}
          <BloomPhoto className="related-portrait__photo" photo={{ ...photo, position: 'var(--pos-now)' }} shown={shown.arrived} fetchPriority="low" />
        </div>
      )}
      <div className="related-portrait__words">
        <SectionHead className="related-portrait__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
        {note && <p className="related-portrait__note t-label">{note}</p>}
        {body?.length > 0 && (
          <div className="related-portrait__body">
            {body.map((p, i) => (
              <p key={i} className="t-body">
                {p}
              </p>
            ))}
          </div>
        )}
        <a className="related-portrait__page" href={page.href}>
          <span className="related-portrait__name t-heading">{page.title}</span>
          {page.text && <span className="related-portrait__text t-meta">{page.text}</span>}
          <span className="related-portrait__link t-meta t-strong">
            {page.label} <ArrowIcon className="icon-arrow--sm related-portrait__arrow" />
          </span>
        </a>
      </div>
    </Section>
  );
}
