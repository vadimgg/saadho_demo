import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useCentre } from '#sections/Gallery/useCentre.js';
import { useLampRoom } from './useLampRoom.js';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-lamp.css';

/**
 * The gallery as a lamp-lit row on the night: the head centred, then the photos in one row
 * across the whole screen, every one at the same height and its own width, so each keeps its
 * shape and none is cropped, and one stands at the screen's centre with its neighbours cut by
 * the screen's edges on both sides. The row dissolves into the night at both edges, so the cut
 * photos fade off rather than being chopped: there is more either way. The reader moves along
 * it with a finger or a trackpad (one photo a swipe, always coming to rest on one at the
 * centre), with the arrows under it, with the arrow keys once it has focus (its ring drawn round
 * the centre photo), or by tapping a neighbour, which comes to the centre (useCentre). Under the
 * row, one caption: the centre
 * photo's, in the section's quieter ink, the old one fading as the row moves and the new one
 * coming once it rests; the slot keeps the height of the longest caption, so the arrows under
 * it never move under a finger pressing them again. Under it, the count between the brush
 * arrows, and the brush line, which fills as the reader moves along, its ink warming from the
 * night's violet through first light to the gold of sunrise.
 *
 * The light, a lamp carried along the row: the centre photo is lit; the others wait dim and
 * quiet in colour (--photo-unlit) and stand a little back. As a photo nears the centre its
 * light comes up with it, following the reader's own scroll; once the row comes to rest on it,
 * the last of its light rises a moment later: its lamp is lit once you have arrived. When the
 * reader has been still a while, the room settles round that one photo, its neighbours dimming
 * a step further; any move brings them back (useLampRoom). On arriving at the gallery, the
 * first photo's lamp is lit and its caption follows; reached unseen, it stands lit at once.
 * Reduced motion: nothing grows or rises, and steps go at once; the light still changes.
 *
 * Widths (gallery-lamp.css): the row as tall as half the screen's height on a laptop, within a
 * floor and a ceiling, and never so tall that its widest photo (a landscape at most) fills more
 * than a little over two thirds of a phone's width (two thirds of a tablet's), so an eighth of
 * the screen or more shows of each neighbour. A photo wider than a landscape is held to that
 * width and stands lower, centred on the row. A row of portraits stands taller than one with
 * landscapes. A photo's light comes up over most of its way to the centre, within a reach of its
 * own (half its width and a third of the row's height), so a neighbour at rest, whatever the
 * shapes, always waits dim.
 * One photo: it stands alone, lit, with its caption; nothing to move, so no count and no focus.
 * Many: the row runs on, the count keeps up.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryLamp({ id, eyebrow, title, titleEm, intro, photos }) {
  const row = useRef(null);
  const items = useRef([]);
  const many = photos.length > 1;
  const { at, settled, told, atStart, atEnd, goTo, step, onKeyDown } = useCentre(row, items, photos.length);
  const { arrived, still } = useArrival(row, 0.4);
  const { room, unseen, wake } = useLampRoom(arrived, still, settled, told);
  const resting = room === 'lit' || room === 'hushed';
  // The shape the row's height is fitted to: its widest photo, or a landscape where one is wider
  // still (that one is held to the widest a photo may be, and stands lower)
  const widest = widestOf(photos.map(shapeOf));
  const captioned = photos.some((photo) => photo.caption);

  return (
    <Section id={id} surface="night" column={false} className="gallery-lamp">
      <SectionHead className="gallery-lamp__head" align="center" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <div className="gallery-lamp__stage" data-room={room} data-arrived={unseen ? 'still' : undefined}>
        <ol
          ref={row}
          className="gallery-lamp__row"
          tabIndex={many ? 0 : undefined}
          onKeyDown={many ? onKeyDown : undefined}
          onPointerMove={many ? wake : undefined}
          onFocus={many ? wake : undefined}
          aria-labelledby={headingId(id)}
          style={{ '--lamp-widest': widest }}
        >
          {photos.map((photo, i) => {
            const centre = i === at;
            return (
              // A tap on a neighbour brings it to the centre: a pointer's shortcut to what the
              // arrows and keys already do
              <li
                key={i}
                ref={(el) => (items.current[i] = el)}
                className={cx('gallery-lamp__item', centre && 'is-centre')}
                style={{ '--ratio': shapeOf(photo) }}
                onClick={centre ? undefined : () => goTo(i)}
              >
                <figure className="gallery-lamp__frame">
                  <Photo className="gallery-lamp__photo" photo={photo} />
                  {/* Each photo keeps its own caption for a screen reader; the eye reads the
                      centre's in the one slot under the row */}
                  {photo.caption && <figcaption className="visually-hidden">{photo.caption}</figcaption>}
                </figure>
              </li>
            );
          })}
        </ol>
        {captioned && (
          <div className="gallery-lamp__captions" aria-hidden="true">
            {photos.map(
              (photo, i) =>
                photo.caption && (
                  <p key={i} className={cx('gallery-lamp__caption t-meta', i === at && resting && 'is-shown')}>
                    {photo.caption}
                  </p>
                ),
            )}
          </div>
        )}
      </div>
      {many && (
        <div className="gallery-lamp__controls">
          <GalleryCount at={at} count={photos.length} onStep={step} atStart={atStart} atEnd={atEnd} />
          <span className="gallery-lamp__progress">
            <InkLine className="gallery-lamp__line" />
          </span>
        </div>
      )}
      <GalleryStatus photos={photos} told={told} />
    </Section>
  );
}
