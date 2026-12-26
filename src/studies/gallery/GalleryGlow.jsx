import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useCentre } from '#sections/Gallery/useCentre.js';
import { useGlow } from './useGlow.js';
import { shapeOf } from './photoShape.js';
import './gallery-glow.css';

/** Where a photo stands from the one at the centre: before it, at it, or after it. */
const placeOf = (i, at) => (i < at ? 'before' : i > at ? 'after' : 'centre');

/**
 * The gallery as a row round one lit photo, the night taking its light: the head centred over
 * a row of photos, every one whole in its own shape at one height, one at the centre in its full
 * light and size, its neighbours either side a little smaller and dim (--photo-unlit), cut by
 * the screen's edges so it is plain there is more. Behind it all the section's night holds a
 * wash of the photo at the centre: the same photo, so blurred and so drawn into the page's
 * violet that it reads as the colour of its lamplight in the room, never as a picture. It
 * dissolves into the plain night at the section's top and foot, so the dawn above and the paper
 * below meet the night as everywhere else.
 *
 * Moving: a swipe or a trackpad moves one photo at a time and settles the next at the centre
 * (useCentre: the row's own scroll, snapped; a mouse's wheel still scrolls the page); the arrows
 * under it (GalleryCount, 03 / 06), the arrow keys and Home and End once it has focus, or a tap
 * on a neighbour do the same. As a photo comes to the centre it grows to its full size and
 * comes into its light with the reader's own scroll, and the one it replaces dims and steps
 * back (where the browser can tie them to the scroll; elsewhere they change as it crosses the
 * centre). The light in the room waits for the row to land: then the night slowly takes the new
 * photo's colour, its wash rising over the last one's as that fades (useGlow). One caption, the
 * centre photo's, stands under the row: it fades as the row moves and the new one rises into
 * place once it rests; its slot is as tall as the longest, so the count never jumps. A screen
 * reader hears each photo's own caption in the list, and, as the reader moves, the photo come
 * to (GalleryStatus).
 *
 * Arrival: when the section first comes into view, the light comes up slowly from plain night;
 * reached unseen, it is simply there (useArrival's `still`). Reduced motion: nothing travels or
 * grows (a step goes at once); the changes of light, on the photos and in the room, stay.
 *
 * Sizes (gallery-glow.css): no photo is wider than two thirds of the screen, so on a phone both
 * neighbours show at its edges; on a laptop they stand half in view or more. The row is about
 * half the screen's height on a laptop, within a floor and a ceiling, every photo at that height;
 * on a narrower screen it is as tall as a square of that greatest width (or its widest photo, if
 * every one is a portrait), so a portrait stands as large as a landscape, and a photo wider than
 * that width is held to it and stands a little lower, on the others' foot line.
 * Few photos: one stands alone with its caption, in its light, with nothing to move; two or
 * three move as many do. Many: the row runs on, the count keeps up, and the room holds only
 * the light it shows and the one it is leaving.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryGlow({ id, eyebrow, title, titleEm, intro, photos }) {
  const row = useRef(null);
  const items = useRef([]);
  const many = photos.length > 1;
  const { at, settled, told, atStart, atEnd, goTo, step, onKeyDown } = useCentre(row, items, photos.length);
  const rest = settled ? at : null;
  const { washes, leaving } = useGlow(rest);
  const { arrived, still } = useArrival(row, 0.3);
  // The shape the row's height is fitted to on a narrow screen: its widest photo, or a square
  // where one is wider (that one is held to the widest a photo may be, and stands lower), so a
  // portrait at the centre of a phone is as large as a landscape, not a thumbnail beside it
  const fit = Math.min(Math.max(...photos.map(shapeOf)), 1);
  const captioned = photos.some((photo) => photo.caption);

  return (
    <Section id={id} surface="night" column={false} className="gallery-glow">
      {/* The room's light: the washes, the night drawn over them, and, until the section
          arrives, the plain night over all */}
      <div className="gallery-glow__room" aria-hidden="true">
        {washes.map(
          ({ key, photo, out }) =>
            photos[photo] && (
              <img
                key={key}
                ref={out ? leaving : undefined}
                className={cx('gallery-glow__wash', out && 'is-out')}
                src={photos[photo].src}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ),
        )}
        <span
          className={cx('gallery-glow__veil', arrived && 'is-lifted')}
          data-arrived={arrived && still ? 'still' : undefined}
        />
      </div>
      <SectionHead className="gallery-glow__head" align="center" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ol
        ref={row}
        className="gallery-glow__row"
        tabIndex={many ? 0 : undefined}
        onKeyDown={many ? onKeyDown : undefined}
        aria-labelledby={headingId(id)}
        style={{ '--glow-fit': fit }}
      >
        {photos.map((photo, i) => {
          const place = placeOf(i, at);
          return (
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className="gallery-glow__item"
              data-place={place}
              style={{ '--ratio': shapeOf(photo) }}
              // A tap on a neighbour brings it to the centre (the arrows and keys do the same)
              onClick={place === 'centre' ? undefined : () => goTo(i)}
            >
              <figure className="gallery-glow__figure">
                <Photo className="gallery-glow__photo" photo={photo} />
                {photo.caption && <figcaption className="visually-hidden">{photo.caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ol>
      {/* For the eye: the centre photo's caption, once the row rests. Every caption is laid in
          the one slot, so it is as tall as the longest */}
      {captioned && (
        <div className="gallery-glow__caption" aria-hidden="true">
          {photos.map((photo, i) => (
            <p key={i} className={cx('gallery-glow__line t-meta', i === rest && 'is-shown')}>
              {photo.caption}
            </p>
          ))}
        </div>
      )}
      {many && (
        <GalleryCount className="gallery-glow__count" at={at} count={photos.length} onStep={step} atStart={atStart} atEnd={atEnd} />
      )}
      <GalleryStatus photos={photos} told={told} />
    </Section>
  );
}
