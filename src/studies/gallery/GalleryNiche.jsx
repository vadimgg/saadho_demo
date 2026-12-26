import { useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useCentre } from '#sections/Gallery/useCentre.js';
import './gallery-niche.css';

// Shown whole, a photo rests in the middle of its niche: its framing position is for a crop
const WHOLE = { objectPosition: '50% 50%' };

/**
 * The gallery as a row of lamp niches on the night, as in a temple's wall: the head centred,
 * then one row of frames all of one upright shape, spaced in one calm rhythm, with one at the
 * row's centre. Each photo is shown whole in its frame, on a mat a shade lighter than the
 * night: a portrait fills its frame, a landscape rests in its middle with the mat above and
 * below, so the rhythm holds whatever the shapes. The niche at the centre is lit, full size,
 * with a faint warm glow round it like a diya's light on the wall; its neighbours stand a
 * little smaller and dim (--photo-unlit, their mats too), cut by the screen's edges on both
 * sides, so there is plainly more to see. The reader moves along it with a finger or a
 * trackpad, one photo a swipe, with the arrows under it, with the arrow keys (and Home, End)
 * once it has focus, or by tapping a neighbour, which comes to the centre (useCentre). Under
 * the row, one caption: the centre photo's, centred; under it, the count between the brush
 * arrows (GalleryCount).
 *
 * The light: a photo grows and comes into its light as it nears the centre and dims as it
 * leaves, following the row's own scroll (a view timeline, gallery-niche.css; where the browser
 * has none, the photo at the centre is lit and the rest dim, in a slow change of light). As the
 * row moves, the caption fades and the glow goes out; once it rests, the new caption fades in,
 * rising a little, and then the glow comes up round the centre, last, and the neighbours
 * recede a little further into the night. When the section first comes into view the same
 * happens: the caption, then the glow; reached unseen, they stand at once (useArrival's
 * `still`), until the reader first moves the row. Reduced motion: nothing grows or rises; the
 * light still changes, and the row jumps rather than glides (useCentre).
 *
 * Sizes (gallery-niche.css): on an upright screen (a phone, a tablet held upright) the centre
 * frame is about seven tenths of the screen's width, never taller than about half its height,
 * with a sliver of each neighbour at the edges; on a wide one (a laptop, a phone on its side)
 * about a quarter of its width, about half its height, with one neighbour each side and the
 * next cut by the edge.
 * Few photos: one stands alone with its caption, with no count, and the row can't be focused;
 * two or three keep the row and the count, the ends of the row standing empty. Many: the row
 * runs on, the count keeps up. The caption keeps the room of the longest, so the count never
 * jumps; with no captions at all there is none.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryNiche({ id, eyebrow, title, titleEm, intro, photos }) {
  const row = useRef(null);
  const items = useRef([]);
  const { at, settled, told, atStart, atEnd, goTo, step, onKeyDown } = useCentre(row, items, photos.length);
  const { arrived, still } = useArrival(row, 0.4);
  const alone = photos.length < 2;
  const captioned = photos.some((photo) => photo.caption);

  // At rest on a photo (and arrived): its caption shows and the glow comes up round it
  const lit = arrived && settled;
  // Reached unseen, the first light stands at once; from the reader's first move on, the
  // light comes and goes in its own time
  const [stirred, setStirred] = useState(false);
  if (!settled && !stirred) setStirred(true);

  return (
    <Section id={id} surface="night" column={false} className="gallery-niche">
      <SectionHead className="gallery-niche__head" align="center" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <div className="gallery-niche__gallery" data-arrived={still && !stirred ? 'still' : undefined}>
        <ol
          ref={row}
          className={cx('gallery-niche__row', lit && 'is-lit')}
          tabIndex={alone ? undefined : 0}
          onKeyDown={alone ? undefined : onKeyDown}
          aria-labelledby={headingId(id)}
        >
          {photos.map((photo, i) => (
            // A neighbour, tapped, comes to the centre: an extra for the hand (the row, its
            // arrows and its keys are the ways for everyone), so it is not a control of its own
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className={cx('gallery-niche__item', i === at && 'is-centre')}
              onClick={i === at ? undefined : () => goTo(i)}
            >
              <figure className="gallery-niche__niche">
                <span className="gallery-niche__glow" aria-hidden="true" />
                <div className="gallery-niche__mat">
                  <Photo className="gallery-niche__photo" photo={photo} style={WHOLE} />
                </div>
                {/* Read with its photo; the eye reads the one under the row */}
                {photo.caption && <figcaption className="visually-hidden">{photo.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ol>
        {captioned && (
          // Every caption in one place, all but the centre's unseen: the place keeps the room
          // of the longest
          <div className="gallery-niche__captions" aria-hidden="true">
            {photos.map(
              (photo, i) =>
                photo.caption && (
                  <p key={i} className={cx('gallery-niche__caption t-meta', lit && i === at && 'is-shown')}>
                    {photo.caption}
                  </p>
                ),
            )}
          </div>
        )}
        {!alone && <GalleryCount className="gallery-niche__count" at={at} count={photos.length} onStep={step} atStart={atStart} atEnd={atEnd} />}
      </div>
      <GalleryStatus photos={photos} told={told} />
    </Section>
  );
}
