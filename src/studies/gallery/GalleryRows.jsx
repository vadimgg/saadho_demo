import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { shapeOf } from './photoShape.js';
import './gallery-rows.css';

/**
 * A gallery as a wall of lamps on the night: the photos in rows across the page's container,
 * in the order the editor set, each whole in its own shape and every row filled from edge to
 * edge, as a justified paragraph fills its lines; the last row, as a paragraph's last line,
 * keeps its photos at the wall's height and stops where they end. Each photo's caption, when
 * it has one, hangs under it in small quiet type, wrapping within the photo's width. The
 * layout is the browser's own (gallery-rows.css), so it holds for any count, any order and any
 * mix of shapes, and reads left to right, row by row, as the eye and a screen reader do.
 *
 * Rows are laid to a height that grows with the screen (on a phone a landscape fills a row and
 * narrower photos go two or three to one; four or five to a row on a laptop) and then stretched
 * to fill the width, a row of few or wide photos growing taller than one of many, never past a
 * cap, so a photo alone on a row stays a photo, not a poster. A gallery of one shows its photo
 * at that cap.
 *
 * The photos wait dim and unlit, and come into their light as the reader reaches them, as diyas
 * are lit across a temple at dusk: a row as it comes up the screen (useArrivals), its photos
 * one after another from the left, each caption a beat after its photo. Nothing moves or grows:
 * only the light changes. A photo the reader did not see coming (gone by in a jump, above the
 * screen when the page opened) is simply lit (data-arrived="still"). Reduced motion keeps the
 * light, a row lighting as one, without the wave along it. The photos are not links:
 * no hover, no pointer. Same props as the kind's content (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryRows({ id, eyebrow, title, titleEm, intro, photos }) {
  const lamps = useRef([]);
  const { reached, from, still } = useArrivals(lamps);
  return (
    <Section id={id} surface="night" column={false} className="gallery-rows">
      <SectionHead className="gallery-rows__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ol className="gallery-rows__wall" style={{ '--from': from }}>
        {photos.map((photo, i) => (
          <li
            key={i}
            ref={(el) => (lamps.current[i] = el)}
            className={cx('gallery-rows__lamp', i < reached && 'is-lit')}
            style={{ '--ar': shapeOf(photo), '--i': i }}
            data-arrived={still[i] ? 'still' : undefined}
          >
            <figure className="gallery-rows__figure">
              <Photo className="gallery-rows__photo" photo={photo} />
              {photo.caption && <figcaption className="gallery-rows__caption t-meta">{photo.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ol>
    </Section>
  );
}
