import { useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { spreadRows } from './spreadRows.js';
import './gallery-spread.css';

/**
 * The gallery as a photo essay on the paper: the night's photos, in the editor's order, laid
 * into spreads as a magazine lays them, each kept whole in its own shape (no cropping), set
 * straight onto the page like prints, with no frame, card or shadow; under each, its caption,
 * small and quiet. Mixed shapes are the design itself: a landscape beside a portrait set a
 * step lower, two portraits stepping down, a wide one alone, each spread set against the one
 * before so the page sways gently from side to side, by the few rules of spreadRows.js, which
 * decides them from each photo's shape alone.
 *
 * Tablet and laptop (a container query): the head opens the first spread, the title and its
 *   line on the left and the first photo on the right, as a magazine opens; then the spreads,
 *   on twelve columns.
 * Phone: the head, then one column: a landscape across it, an upright photo a little narrower
 *   and set against its left and right edges in turn, so the column keeps a gentle rhythm.
 *
 * Each photo arrives once, as the reader comes down to it (useArrivals), like ink settling on
 * the page: it comes up out of a soft blur and into its light (from --photo-unlit), rising a
 * little, and its caption follows a beat later; photos reached together come in reading
 * order. A photo passed unseen, or reached in a leap, is simply there (data-arrived="still").
 * Reduced motion: nothing rises; the fade and the blur clearing stay.
 *
 * One photo stands beside the head alone; any number repeat the rules; a last upright photo
 * alone keeps its caption beside it. A photo without a caption keeps no room for one. The
 * photos are not links. Same props as the kind's content (src/sections/Gallery/gallery.js, `read`).
 */
export function GallerySpread({ id, eyebrow, title, titleEm, intro, photos }) {
  const rows = useMemo(() => spreadRows(photos), [photos]);
  const items = useRef([]);
  const { reached, from, still } = useArrivals(items);
  return (
    <Section id={id} surface="paper" column={false} className="gallery-spread">
      <div className="gallery-spread__frame">
        <div className="gallery-spread__layout">
          <SectionHead className="gallery-spread__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
          <ol className="gallery-spread__photos" style={{ '--rows': rows.length, '--from': from }}>
            {rows.flatMap((row, r) =>
              row.items.map(({ index: i, ratio, col, span, lower, beside, side }) => {
                const photo = photos[i];
                return (
                  <li
                    key={i}
                    ref={(el) => (items.current[i] = el)}
                    className={cx(
                      'gallery-spread__photo',
                      `gallery-spread__photo--${side}`,
                      lower && 'gallery-spread__photo--lower',
                      beside && 'gallery-spread__photo--beside',
                      i < reached && 'is-lit',
                    )}
                    style={{ '--i': i, '--row': r + 1, '--col': col, '--span': span, '--beside': beside, '--cover': span + (beside ?? 0), '--ratio': ratio }}
                    data-arrived={still[i] ? 'still' : undefined}
                  >
                    <figure className="gallery-spread__figure">
                      <Photo className="gallery-spread__print" photo={photo} />
                      {photo.caption && <figcaption className="gallery-spread__caption t-meta">{photo.caption}</figcaption>}
                    </figure>
                  </li>
                );
              }),
            )}
          </ol>
        </div>
      </div>
    </Section>
  );
}
