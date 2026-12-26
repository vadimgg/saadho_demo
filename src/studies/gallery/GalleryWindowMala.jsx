import { useMemo, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { MalaCount } from './MalaCount.jsx';
import { useWindow } from './useWindow.js';
import { WindowStage } from './WindowStage.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-window-mala.css';

/**
 * The window gallery with a mala for its count, the title written with light, on the night.
 *
 * The head, once, as the section arrives: a brush rule is painted on under the title, then the
 * title is written with light: a soft sweep passing over it from the left, a feathered edge
 * rather than a wipe, the words coming up warm gold where it passes and settling to their ink
 * behind it (whole words, never split: a two-line title is lit line after line, as it is
 * read); the opening line fades in under the rule as the light goes on.
 *
 * The stage is the window gallery's (WindowStage, useWindow): one photo whole in the middle,
 * slivers of its neighbours either side to the screen's edges, the next sliver opening into
 * its whole photo as the reader moves on; a hand can draw it across (a finger, a trackpad's
 * swipe), and a tap on a sliver brings that photo in. Under it, the centre photo's caption,
 * written in on each move from the side its photo came from: a feathered light passing over it
 * left to right going on, right to left going back, the words drifting the last few pixels into
 * place with the photo; it begins part way through the move, so it arrives with the photo. The
 * caption it replaces fades at once, as it does while a hand holds the stage. Every caption
 * shares the one place, as tall as the longest, so what is under it never moves.
 *
 * Under the caption, the count as a mala (MalaCount): a bead a photo on a thread hanging in a
 * slight arc between the two brush arrows, the guru bead first, the bead on show lit gold, the
 * light passing along the thread from bead to bead as the reader moves, the figures small
 * under it. An arrow under the pointer or the keyboard's focus lifts the sliver it would bring
 * toward its light (the stage's hint). Past two dozen photos one bead slides along the thread.
 *
 * Layout: as the window gallery's at every width (window-stage.css): the head and caption
 * centred in a reading column, the stage to the screen's edges; the mala as wide as its beads
 * need, narrowing on a phone (smaller beads, closer) so twenty still fit between the arrows.
 * Motion: slow and soft, nothing by itself. Reduced motion: the title and the caption fade in
 * (the light doesn't sweep, the words don't drift), the stage crossfades, and the mala's light
 * simply changes. Reached unseen, all of it is shown at once until the reader first moves.
 * Few photos: one is the photo and its caption, with no mala; two or three, a short mala.
 * Accessibility: as the window gallery's: the stage a carousel named by the heading, the
 * arrows real buttons (dimmed, still focusable, at the ends), the beads and figures hidden from
 * screen readers, which hear where they are from the live region (GalleryStatus).
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryWindowMala({ id, eyebrow, title, intro, photos }) {
  const head = useRef(null);
  const stage = useRef(null);
  const count = photos.length;
  const many = count > 1;
  const shapes = useMemo(() => photos.map(shapeOf), [photos]);
  const written = useArrival(head);
  const { arrived, still } = useArrival(stage);
  const win = useWindow(stage, shapes);
  // A hand holding the stage (dragging) is a move under way, as `moving` is
  const { at, dragging, moved, release, told, dir, step } = win;
  // Reached unseen, the caption and the mala stand as they are until the reader first moves the
  // stage or takes hold of it, as the stage does
  const unmoved = still && !moved;
  // Which way an arrow under the hand would go, so the stage lifts that sliver
  const [hint, setHint] = useState(0);
  // The shape the stage's height is fitted to: its widest photo, or a landscape where one is
  // wider still (that one is held to the widest a photo may be, and stands lower)
  const widest = widestOf(shapes);
  const captioned = photos.some((photo) => photo.caption);

  return (
    <Section id={id} surface="night" column={false} className="gallery-window-mala">
      <div ref={head} className={cx('gallery-window-mala__head', written.arrived && 'is-lit')} data-arrived={written.still ? 'still' : undefined}>
        <SectionHead
          className="gallery-window-mala__heading"
          id={id}
          eyebrow={eyebrow}
          title={<span className="gallery-window-mala__title">{title}</span>}
          align="center"
          mark={<Ornament className="gallery-window-mala__rule" name="rule-m" drawn={written.arrived} />}
        />
        {intro && <SectionIntro className="gallery-window-mala__intro" intro={intro} />}
      </div>
      <WindowStage
        stageRef={stage}
        photos={photos}
        shapes={shapes}
        win={win}
        lit={arrived}
        still={still}
        labelledBy={headingId(id)}
        widest={widest}
        hint={hint}
      />
      {captioned && (
        <div
          className="gallery-window-mala__captions"
          data-arrived={unmoved ? 'still' : undefined}
          // Let go by a hand, the stage has only the rest of its way to go: the caption comes as
          // much sooner
          style={{ '--mala-release': release ?? 1 }}
        >
          {photos.map(
            (photo, i) =>
              photo.caption && (
                <p
                  key={i}
                  className={cx('gallery-window-mala__caption t-meta', arrived && !dragging && i === at && 'is-shown')}
                  // Written in from the side its photo came from: going on (and the first), from
                  // the left as it is read; going back, from the right
                  data-from={dir < 0 ? 'back' : 'on'}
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
          <MalaCount className="gallery-window-mala__count" at={at} count={count} onStep={step} strung={arrived} still={unmoved} onHint={setHint} />
        </>
      )}
    </Section>
  );
}
