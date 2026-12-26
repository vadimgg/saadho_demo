import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { useRingTurn } from './useRingTurn.js';
import './gallery-ring.css';

/** Cards enough to stand round a ring, so each faces a little way round and the arc is a gallery's,
    not a box's: fewer photos go round more than once (the repeats are hidden from readers) */
const RING_MIN = 10;

/**
 * The gallery as a ring of photographs standing close together round a centre, turned by the
 * page's own scroll: the section pins while the ring turns once through its photos, the one
 * at the front facing the reader, the rest curving away to either side (the ones round the
 * back are not drawn). The scroll is never taken over: the reader scrolls the page as always
 * and the ring follows it, and the page moves on once the last photo has come to the front.
 *
 * Light on the page: nothing runs in script where the browser can drive an animation by the
 * scroll (the turn is one transform on the ring, the compositor's, and no photo is touched), the
 * photos are lazy and a few small cards, and the back of each card is not painted. Elsewhere a
 * frame-throttled listener runs only while the section is on the screen (useRingTurn). Reduced
 * motion: nothing turns; the photos lie together in a wrapped grid.
 *
 * The cards are one shape (the photo kept to its own `position`), their gaps small: the ring's
 * radius is worked from the card's width and the count so neighbours almost touch.
 * A few photos are set round more than once to fill the ring (RING_MIN); the turn takes the
 * reader from the first photo to the last, the repeats only filling the sides.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`); a photo's `label` stands on its card.
 */
export function GalleryRing({ id, eyebrow, title, titleEm, intro, photos }) {
  const track = useRef(null);
  useRingTurn(track);
  const count = photos.length * Math.ceil(RING_MIN / photos.length);
  return (
    <Section id={id} surface="night" column={false} className="gallery-ring">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <div ref={track} className="gallery-ring__track" style={{ '--n': count, '--steps': photos.length - 1 }}>
        <div className="gallery-ring__stage">
          <ul className="gallery-ring__ring">
            {Array.from({ length: count }, (_, i) => {
              const p = photos[i % photos.length];
              return (
                <li key={i} className="gallery-ring__card" style={{ '--i': i }} aria-hidden={i >= photos.length || undefined}>
                  <Photo photo={p} className="gallery-ring__photo" />
                  {p.label && <span className="gallery-ring__label t-label">{p.label}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
