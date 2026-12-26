import { Fragment, useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useInkWords } from './useInkWords.js';
import { useWayHint } from './useWayHint.js';
import { useWindow } from './useWindow.js';
import { WindowStage } from './WindowStage.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-window-later.css';

/** A plate's number as two figures at least ('03'), so the index keeps its width. */
const figure = (n) => String(n).padStart(2, '0');

/**
 * The window gallery, told as the night goes on: Earlier and Later. The stage is the window
 * gallery's (WindowStage: one photo whole in the middle, slivers of the photos before and after
 * it to the screen's edges, the next sliver opening into its photo as the reader moves on). The
 * vigil runs in order, dusk to dawn, so the ways through it are named for the night: Earlier,
 * Later (the content's words), either side of the caption, which is the instrument.
 *
 * The head, once, as the section arrives: the title settles like ink, each word coming out of a
 * soft blur and a little below, then sharpening where it stands, one after another, its blur
 * outlasting its fade, so the ink settles after it appears (useInkWords); the opening line then
 * clears from a lighter blur, fading in. Reached unseen, both are simply there.
 *
 * Under the stage, one line: ← Earlier · 03/06 · the caption · Later →. The caption is led by
 * a small plate index in the section's accent, as in a photo book. On each move it changes
 * without moving: the old one softens into a blur as it fades, and as the stage settles the new
 * one sharpens out of a deeper blur, fading in; while a hand holds the stage it waits. Every
 * caption shares the one place, as tall and wide as the longest, so nothing beside it shifts
 * (and the ways never slip from under a pointer pressing on). Earlier and Later are each the
 * brush arrow beside its word, pointing outwards, one button; hovered or focused, the arrow
 * leans and the nearest sliver that way rises toward its light (the stage's `hint`). At the
 * first photo Earlier gives way to a brush sign-off, painted on as the row's end is reached
 * (Later likewise at the last): it says so (aria-disabled) and leaves the Tab order, but keeps
 * a focus it has, so a reader pressing on to the end isn't dropped to the page.
 *
 * Layout: the stage as the window gallery's (window-stage.css). The line is centred under it,
 * the caption between the ways, as wide as the longest caption up to a short line, wrapping
 * beyond it; on a phone, where the three can't share a line, the caption takes its own line(s)
 * and Earlier and Later sit under it at either end. The stage takes ←/→ (and Home/End) once it
 * has focus, a hand drawing it along, and a tap on a sliver (WindowStage).
 * Few photos: one is the photo and its caption alone, with no ways and no index; two, the
 * centre and the other as a sliver, one way always signed off. Many: the stage fetches only
 * what comes in sight; the index reads 07/20 as well as 03/06.
 * Accessibility: the stage as the window gallery's (a carousel group named by the heading); the
 * ways' visible words are their names; the index and the outgoing caption are hidden from
 * screen readers, and a polite live region names the photo moved to (GalleryStatus). The
 * title, while its words are drawn apart, is read from a hidden copy.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryWindowLater({ id, eyebrow, title, intro, photos, earlier, later }) {
  const head = useRef(null);
  const ink = useRef(null);
  const stage = useRef(null);
  const count = photos.length;
  const many = count > 1;
  const shapes = useMemo(() => photos.map(shapeOf), [photos]);
  const opening = useArrival(head);
  const phase = useInkWords(ink, opening);
  const { arrived, still } = useArrival(stage);
  const win = useWindow(stage, shapes);
  const { at, told, step } = win;
  // A finger or a trackpad holding the stage (useWindow's `dragging`, where the stage has it)
  const dragging = win.dragging ?? false;
  const atStart = at === 0;
  const atEnd = at === count - 1;
  const { hint, wayProps } = useWayHint(atStart, atEnd);
  // The shape the stage's height is fitted to: its widest photo, or a landscape where one is
  // wider still (as the window gallery's)
  const widest = widestOf(shapes);
  const captioned = photos.some((photo) => photo.caption);
  // Reached unseen, the line is shown at once, until the reader first moves
  const quiet = still && !(win.moving || dragging || told !== null) ? 'still' : undefined;
  const words = useMemo(() => String(title).split(/\s+/).filter(Boolean), [title]);

  const heading =
    phase === 'done' ? (
      title
    ) : phase === 'wait' ? (
      <span className="gallery-window-later__unlit">{title}</span>
    ) : (
      <>
        <span className="visually-hidden">{title}</span>
        <span ref={ink} className="gallery-window-later__ink" style={{ '--words': words.length }} aria-hidden="true">
          {words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="gallery-window-later__word" style={{ '--word': i }}>
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      </>
    );

  const way = (dir, name, end) => (
    <button
      type="button"
      className={cx('gallery-window-later__way t-label', dir < 0 ? 'gallery-window-later__way--earlier' : 'gallery-window-later__way--later')}
      aria-disabled={end || undefined}
      // At the row's end, out of the Tab order, though it keeps a focus it has
      tabIndex={end ? -1 : undefined}
      onClick={end ? undefined : () => step(dir)}
      {...wayProps(dir)}
    >
      {dir < 0 && <ArrowIcon className="gallery-window-later__arrow" />}
      <span className="gallery-window-later__name">{name}</span>
      {dir > 0 && <ArrowIcon className="gallery-window-later__arrow" />}
      <span className="gallery-window-later__sign" data-arrived={quiet}>
        <Ornament className="gallery-window-later__rule" name="rule-s" drawn={arrived && end} />
      </span>
    </button>
  );

  return (
    <Section id={id} surface="night" column={false} className="gallery-window-later">
      <div ref={head} className="gallery-window-later__top" data-arrived={opening.still ? 'still' : undefined}>
        <SectionHead className="gallery-window-later__head" id={id} eyebrow={eyebrow} title={heading} align="center" />
        {intro && <SectionIntro className={cx('gallery-window-later__intro', phase !== 'wait' && 'is-shown')} intro={intro} />}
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
      {(many || captioned) && (
        <div className="gallery-window-later__line">
          {many && way(-1, earlier, atStart)}
          <div className="gallery-window-later__plates" data-arrived={quiet}>
            {photos.map(
              (photo, i) =>
                (many || photo.caption) && (
                  <p
                    key={i}
                    className={cx('gallery-window-later__plate t-meta', arrived && !dragging && i === at && 'is-shown')}
                    aria-hidden={i !== at || undefined}
                  >
                    {many && (
                      <span className="gallery-window-later__index t-label" aria-hidden="true">
                        {figure(i + 1)}/{figure(count)}
                      </span>
                    )}
                    {many && photo.caption && <Ornament className="gallery-window-later__dot" name="dot" />}
                    {photo.caption}
                  </p>
                ),
            )}
          </div>
          {many && way(1, later, atEnd)}
        </div>
      )}
      {many && <GalleryStatus photos={photos} told={told} />}
    </Section>
  );
}
