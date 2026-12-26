import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { afterTransitions } from '#lib/motion.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import { GalleryCount } from './GalleryCount.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-strip.css';

/**
 * The gallery as a strip of film on the night: the head in the page's column, then the photos
 * in one row, every one at the same height and its own width, so each keeps its shape and none
 * is cropped. The row starts at the column's edge and runs off the screen's right edge, so the
 * next photo peeks in; the reader moves along it with a finger or a trackpad, or photo by photo
 * with the arrows under it or the arrow keys once it has focus (useDeck). It is a scroller of its
 * own that snaps gently to each photo's start, so the page's own scroll is never taken over. A
 * caption, where a photo has one, stands under it in the section's quieter ink and wraps within
 * the photo's width; the row is as tall as its longest, so the count never jumps.
 *
 * The light: the photos in view are lit; those waiting in the margin, or gone by, sit dim and
 * quiet in colour (--photo-unlit), as by a lamp not yet lit. As one comes into view it warms
 * into its light, its caption following, and as it leaves it dims again. When the section
 * first comes into view, the photos in view are lit one after another. Light only: nothing
 * travels or grows, so reduced motion keeps it all. Reached unseen (a jump, the page reopened
 * below it), the photos stand lit at once (useArrival's `still`).
 *
 * Under the row, in the column: the count between the brush arrows (GalleryCount), each step
 * bringing the next or previous photo to the column's edge, and beside it the brush line
 * (InkLine), which fills as the reader moves along the strip, its ink warming from the night's
 * violet through first light to the gold of sunrise, as the vigil ends (driven by the row's own
 * scroll where the browser can; elsewhere it simply shows, whole and gold).
 *
 * Heights (gallery-strip.css): about half the screen's height on a laptop, within a floor and a
 * ceiling; never so tall that the strip's widest photo (a landscape at most) fills more than
 * about four fifths of the screen's width, so on a phone or an upright tablet one stands with
 * the next peeking in, a strip of portraits standing taller than one with landscapes, and on a
 * laptop two or three photos stand side by side. A photo wider than a landscape is held to that
 * width and stands lower, on the others' foot line.
 * Few photos: when all of them fit, the row simply stands in the column from its edge, without
 * the count or the line, and nothing in it can be scrolled; one photo stands alone with its
 * caption. Many: the row runs on and the count keeps up.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryStrip({ id, eyebrow, title, titleEm, intro, photos }) {
  const row = useRef(null);
  const frames = useRef([]);
  const { arrived, still } = useArrival(row, 0.4);
  const { shown, atStart, atEnd, goTo } = useDeck(row, frames, photos.length);
  const fits = atStart && atEnd;
  // The shape the row's height is fitted to on a narrow screen: its widest photo, or a landscape
  // where one is wider still (that one is held to the widest a photo may be, and stands lower)
  const widest = widestOf(photos.map(shapeOf));

  // The arrival: the photos in view at that moment are lit in turn; once their light has come
  // up (or at once, reached unseen), every later change of light is the photo's own
  const [settled, setSettled] = useState(false);
  const arriving = arrived && !settled;
  useEffect(() => {
    if (!arriving) return;
    let live = true;
    afterTransitions(row.current, (t) => t.transitionProperty === 'filter').then(() => live && setSettled(true));
    return () => {
      live = false;
    };
  }, [arriving]);

  // The count's place: the first photo in view, held while a swipe passes between two
  const first = shown.indexOf(true);
  const [at, setAt] = useState(0);
  if (first >= 0 && first !== at) setAt(first);

  // A step brings the next photo's start to the column's edge: by that photo, not by a fixed
  // distance, since the photos are of many widths
  const last = photos.length - 1;
  const step = (dir) => goTo(Math.min(Math.max(at + dir, 0), last));

  // On the focused row the arrow keys step as the arrows do (the browser's own small nudge
  // would stop between two photos), and Home and End go to either end of the strip
  const onKeyDown = (e) => {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key];
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    goTo(Math.min(Math.max(to, 0), last));
  };

  let order = 0;
  return (
    <Section id={id} surface="night" column={false} className="gallery-strip">
      <SectionHead className="gallery-strip__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ol
        ref={row}
        className={cx('gallery-strip__row', arriving && !still && 'is-arriving')}
        tabIndex={fits ? undefined : 0}
        onKeyDown={fits ? undefined : onKeyDown}
        aria-labelledby={headingId(id)}
        style={{ '--strip-widest': widest }}
        data-arrived={arriving && still ? 'still' : undefined}
      >
        {photos.map((photo, i) => {
          const lit = arrived && Boolean(shown[i]);
          return (
            <li
              key={i}
              ref={(el) => (frames.current[i] = el)}
              className={cx('gallery-strip__frame', lit && 'is-lit')}
              style={{ '--ratio': shapeOf(photo), ...(lit && arriving && { '--order': order++ }) }}
            >
              <figure className="gallery-strip__figure">
                <Photo className="gallery-strip__photo" photo={photo} />
                {photo.caption && <figcaption className="gallery-strip__caption t-meta">{photo.caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ol>
      {!fits && (
        <div className="gallery-strip__controls">
          {/* At the strip's end the count reads its last (06 / 06), where Next has nowhere to go;
              a step back still goes from the first photo in view */}
          <GalleryCount className="gallery-strip__count" at={atEnd ? last : at} count={photos.length} onStep={step} atStart={atStart} atEnd={atEnd} />
          <span className="gallery-strip__progress">
            <InkLine className="gallery-strip__line" />
          </span>
        </div>
      )}
    </Section>
  );
}
