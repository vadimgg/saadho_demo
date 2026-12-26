import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { useCandle } from './useCandle.js';
import { shapeOf } from './photoShape.js';
import './gallery-candle.css';

/** What a photo is called where it is named on its own (a frame in the rail, the live region). */
const nameOf = (photo) => photo.caption || photo.alt;

/**
 * A gallery as one lamp at a time, on the night: one photo stands in a stage under the head,
 * whole and in its own shape, in a lamp's pool of light (Lamplight), so a portrait stands in a
 * warm glow rather than between black bars, and its caption is under it. The reader changes
 * the photo: the one on show dissolves while the next comes up in its place, never sliding or
 * zooming, and its caption dissolves into the next one's. Nothing changes by itself.
 *
 * Under the caption, the count between its arrows (GalleryCount), then a rail of small frames,
 * one for each photo in its own shape: the one on show lit, with a small flame put down under
 * it, the others waiting unlit until hovered or focused; touching one shows it. With a few the
 * rail is a short row in the middle; with many it scrolls sideways under a finger and follows
 * the reader (useCandle).
 * The stage takes ←/→ (and Home/End) once it has focus, and a sideways swipe.
 * When the stage first comes into view, the lamp is lit under the first photo, which comes into
 * its light, once (shown lit at once when reached unseen: useArrival).
 *
 * Layout: the stage is square on a phone, within the gutters; from a tablet up it lies
 * across (3:2), a little wider than a reading column, and never taller than the screen leaves
 * room for under the header with its controls below it. The captions share one place, as tall
 * as the longest, so the count and the rail never move under the reader's finger.
 * One photo is the stage and its caption alone; two or more add the count and the rail.
 * Only the photo on show and those either side of it are fetched for the stage, so twenty cost
 * three; the rail's frames load as the browser lets them (lazily).
 * Accessibility (the carousel pattern): a group described as a carousel, named by the heading;
 * each photo a group described as a slide ("3 of 6"), those not on show inert; the rail's
 * frames are buttons, the one on show aria-current; a polite live region says the new photo's
 * place and caption once the reader changes it.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryCandle({ id, eyebrow, title, titleEm, intro, photos }) {
  const stage = useRef(null);
  const rail = useRef(null);
  const frames = useRef([]);
  const count = photos.length;
  const many = count > 1;
  const { at, go, step, near, moved, stageProps } = useCandle(count, rail, frames);
  const { arrived, still } = useArrival(stage);
  const arrival = still ? 'still' : undefined;
  const captioned = photos.some((photo) => photo.caption);

  return (
    <Section id={id} surface="night" column={false} className="gallery-candle">
      <SectionHead className="gallery-candle__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <div
        className="gallery-candle__show"
        {...(many && { role: 'group', 'aria-roledescription': 'carousel', 'aria-labelledby': headingId(id) })}
      >
        <div
          ref={stage}
          className={cx('gallery-candle__stage', arrived && 'is-lit')}
          {...(many && { tabIndex: 0, 'aria-keyshortcuts': 'ArrowLeft ArrowRight Home End', ...stageProps })}
        >
          <span className="gallery-candle__lamp" data-arrived={arrival}>
            <Lamplight lit={arrived} />
          </span>
          {photos.map((photo, i) => {
            const hidden = i !== at;
            return (
              <div
                key={i}
                className={cx('gallery-candle__slide', !hidden && 'is-shown')}
                style={{ '--shape': shapeOf(photo) }}
                {...(many && { role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${count}` })}
                inert={hidden}
                aria-hidden={hidden || undefined}
              >
                {near(i) && (
                  <span className="gallery-candle__frame" data-arrived={arrival}>
                    <Photo className="gallery-candle__photo" photo={photo} eager={!hidden} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {/* Every caption in one place, so the controls under them keep still as they change; the
            one on show is read after the stage, as it is seen */}
        {captioned && (
          <div className="gallery-candle__captions">
            {photos.map(
              (photo, i) =>
                photo.caption && (
                  <p key={i} className={cx('gallery-candle__caption t-meta', i === at && 'is-shown')} aria-hidden={i !== at || undefined}>
                    {photo.caption}
                  </p>
                ),
            )}
          </div>
        )}
        {many && (
          <>
            <p className="visually-hidden" aria-live="polite">
              {moved ? `${at + 1} of ${count}: ${nameOf(photos[at])}` : ''}
            </p>
            <GalleryCount className="gallery-candle__count" at={at} count={count} onStep={step} atStart={at === 0} atEnd={at === count - 1} />
            <ol ref={rail} className="gallery-candle__rail">
              {photos.map((photo, i) => (
                <li key={i} ref={(el) => (frames.current[i] = el)} className="gallery-candle__rail-item">
                  <button
                    type="button"
                    className={cx('gallery-candle__thumb', i === at && 'is-current')}
                    style={{ '--shape': shapeOf(photo) }}
                    aria-current={i === at ? 'true' : undefined}
                    aria-label={`Photo ${i + 1}: ${nameOf(photo)}`}
                    onClick={() => go(i)}
                  >
                    {/* Named by the button, so the picture itself says nothing */}
                    <Photo className="gallery-candle__thumb-photo" photo={{ ...photo, alt: '' }} />
                    <Ornament className="gallery-candle__flame" name="flame" drawn={i === at} />
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Section>
  );
}
