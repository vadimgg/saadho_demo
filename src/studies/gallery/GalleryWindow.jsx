import { useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useWindow } from './useWindow.js';
import { WindowStage } from './WindowStage.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-window.css';

/**
 * The gallery as opening windows, on the night: under the head, one photo in the middle of a
 * stage (WindowStage) that runs to the screen's edges, whole and in its own shape, in its light. Either side
 * of it, a gap away, the photo before and the photo after stand as slivers: tall, narrow
 * windows of the same height onto the middle of each, unlit (--photo-unlit), like the edges of
 * the pages either side of an open book. Where there is room, more stand beyond them, each
 * narrower and dimmer, further from the lamp; the outermost is cut by the screen's edge where
 * the row goes on, and stops short of it where the row ends. At the first photo nothing stands
 * to its left (at the last, to its right), so the row's ends are plain to see.
 *
 * Moving on: the next sliver opens into its whole photo as it comes to the centre, its window
 * widening, and its light rises as it opens; the photo that was there closes into a sliver on
 * the other side, and the far sliver dims away as the one beyond comes in from the edge. Slow
 * and calm (--dur-settle), and nothing moves by itself. A jump to a photo not yet on the stage
 * (Home, End) crossfades the stage into its next state instead; so does every move under
 * reduced motion, where nothing travels or opens (useWindow). The stage arrives once: the
 * centre photo comes into its light as it comes into view (at once, reached unseen).
 *
 * Under it, one caption: the centre photo's, which fades as a move begins (or a hand takes
 * hold of the stage) and comes, rising a
 * little, once the stage has settled; every caption shares the one place, as tall as the
 * longest, so the controls never move. Then the count between its arrows (GalleryCount). The
 * stage takes ←/→ (and Home/End) once it has focus, a sideways swipe, and a tap or click on a
 * sliver, which brings that photo to the centre (the slivers alone show a pointer).
 *
 * Layout (window-stage.css, useWindow): the stage's height is about half the screen's on a
 * laptop, within a floor and a ceiling, and never so tall that the gallery's widest photo (a
 * landscape at most) takes more than about three quarters of the screen's width: on a phone the
 * centre takes most of it with one sliver either side, on a tablet one or two, on a laptop up
 * to three. Every photo stands at that height in its own shape; one wider than a landscape is
 * held to that width and stands lower, in the middle. A sliver is never more than about a third
 * as wide as it is tall, so round a portrait on a wide screen the slivers fan out and the night
 * shows past them, and the centre stays the one photo seen whole.
 * Few photos: one is the photo and its caption alone, without the count; two, the centre and
 * the other as a sliver. Many: only the windows in sight (and those that have been) are
 * fetched, so twenty cost what can be seen.
 * Accessibility (the carousel pattern, lightly): the stage is a group described as a carousel,
 * named by the heading, and focusable; the centre photo is a slide ("3 of 6") with its alt; the
 * slivers are hidden from screen readers, as previews of photos the arrows reach; a polite live
 * region names the photo moved to once the stage settles (GalleryStatus).
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryWindow({ id, eyebrow, title, titleEm, intro, photos }) {
  const stage = useRef(null);
  const count = photos.length;
  const many = count > 1;
  const shapes = useMemo(() => photos.map(shapeOf), [photos]);
  const { arrived, still } = useArrival(stage);
  const win = useWindow(stage, shapes);
  const { at, moving, dragging, told, step } = win;
  // The shape the stage's height is fitted to: its widest photo, or a landscape where one is
  // wider still (that one is held to the widest a photo may be, and stands lower)
  const widest = widestOf(shapes);
  const captioned = photos.some((photo) => photo.caption);

  return (
    <Section id={id} surface="night" column={false} className="gallery-window">
      <SectionHead className="gallery-window__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <WindowStage
        stageRef={stage}
        photos={photos}
        shapes={shapes}
        win={win}
        lit={arrived}
        still={still}
        labelledBy={headingId(id)}
        widest={widest}
      />
      {captioned && (
        <div className="gallery-window__captions">
          {photos.map(
            (photo, i) =>
              photo.caption && (
                <p
                  key={i}
                  className={cx('gallery-window__caption t-meta', arrived && !moving && !dragging && i === at && 'is-shown')}
                  aria-hidden={i !== at || undefined}
                >
                  {photo.caption}
                </p>
              ),
          )}
        </div>
      )}
      {many && (
        <>
          <GalleryStatus photos={photos} told={told} />
          <GalleryCount className="gallery-window__count" at={at} count={count} onStep={step} atStart={at === 0} atEnd={at === count - 1} />
        </>
      )}
    </Section>
  );
}
