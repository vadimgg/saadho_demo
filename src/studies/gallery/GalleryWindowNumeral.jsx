import { useMemo, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { NumeralCount } from './NumeralCount.jsx';
import { RisingTitle } from './RisingTitle.jsx';
import { useCaptionTurn } from './useCaptionTurn.js';
import { useRisingLines } from './useRisingLines.js';
import { useWindow } from './useWindow.js';
import { WindowStage } from './WindowStage.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-window-numeral.css';

/**
 * The window gallery with a numeral, and lines rising from the horizon, on the night. The
 * stage is the window gallery's (WindowStage, useWindow): one photo whole in the middle, in its
 * light, the photos before and after it as narrow slivers either side to the screen's edges;
 * moving on, the next sliver opens into its photo as the last closes into a sliver.
 *
 * The opening, once, as the section comes into view: the title's lines rise one after
 * another, each out of an invisible line just under it, slowly and with no overshoot
 * (RisingTitle, useRisingLines); then the line under it comes up a little and into its light,
 * a moment after the last line has begun to rise. Reached unseen, both are simply there; under
 * reduced motion the title fades in whole, then the line under it.
 *
 * Under the stage, the centre photo's caption. Moving on, the two exchange as the photo comes
 * to rest: the old one drifts up a little and fades, and the new one rises into its place just
 * after; all share one place, as tall as the longest, so nothing under them moves. While a hand
 * holds the stage the caption waits, and changes once it lets go (useCaptionTurn). Reduced
 * motion: they crossfade.
 *
 * Then the count, ←  03 ⁓ 06  →  (NumeralCount): the photo on show a numeral in the night's
 * gold, a brush stroke, the total small; only the digits that change roll, up going on and
 * down going back, and the stroke is painted again under the new number. On a laptop it stands
 * in the middle with the arrows well apart from it; on a phone the arrows go out to the
 * column's edges, under the slivers, where the thumbs are. An arrow hovered or focused lifts
 * the sliver it would bring toward its light.
 *
 * The stage takes ←/→ (and Home/End) once focused, a finger or a trackpad drawing it sideways,
 * and a tap on a sliver.
 * Few photos: one is the photo and its caption alone, with no count; two, the centre and a
 * sliver. Many: twenty set the count in two digits, and only what is in sight is fetched.
 * Accessibility: the title is read whole, from a hidden copy, while its lines rise; the stage
 * is a carousel named by the heading, its centre a slide ("3 of 6"); the figures are for the
 * eye, and a polite live region names the photo moved to once the stage settles.
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryWindowNumeral({ id, eyebrow, title, intro, photos }) {
  const opening = useRef(null);
  const titleRef = useRef(null);
  const stage = useRef(null);
  const count = photos.length;
  const many = count > 1;
  const shapes = useMemo(() => photos.map(shapeOf), [photos]);
  const head = useArrival(opening);
  const { phase, lines } = useRisingLines(titleRef, title, head);
  const { arrived, still } = useArrival(stage);
  const win = useWindow(stage, shapes);
  const { at, dragging, moved, told, dir, step } = win;
  const turn = useCaptionTurn(at, dragging);
  // Which way the arrow under a mouse or focus goes; it hints at a photo only where there is one
  const [pointing, setPointing] = useState(0);
  const hint = (pointing < 0 && at > 0) || (pointing > 0 && at < count - 1) ? pointing : 0;
  // The shape the stage's height is fitted to: its widest photo, a landscape at most
  const widest = widestOf(shapes);
  const captioned = photos.some((photo) => photo.caption);
  // Reached unseen, what stands under the stage is there at once, as the stage is, until the
  // reader first moves it or takes hold of it
  const unseen = still && !moved;

  return (
    <Section id={id} surface="night" column={false} className="gallery-window-numeral">
      <div
        ref={opening}
        className="gallery-window-numeral__opening"
        data-arrived={head.still ? 'still' : undefined}
        // How many lines the title rises in, so the line under it waits for the last
        style={{ '--lines': lines?.length ?? 1 }}
      >
        <SectionHead
          className="gallery-window-numeral__head"
          id={id}
          eyebrow={eyebrow}
          title={<RisingTitle titleRef={titleRef} text={title} phase={phase} lines={lines} />}
          align="center"
        />
        {intro && <SectionIntro className={cx('gallery-window-numeral__intro', phase !== 'waiting' && 'is-shown')} intro={intro} />}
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
      <div className="gallery-window-numeral__foot" data-arrived={unseen ? 'still' : undefined}>
        {captioned && (
          <div className="gallery-window-numeral__captions">
            {photos.map(
              (photo, i) =>
                photo.caption && (
                  <p
                    key={i}
                    className={cx(
                      'gallery-window-numeral__caption t-meta',
                      arrived && i === turn.at && 'is-shown',
                      i === turn.left && 'is-leaving',
                    )}
                    aria-hidden={i !== turn.at || undefined}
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
            <NumeralCount
              className="gallery-window-numeral__count"
              at={at}
              count={count}
              dir={dir}
              onStep={step}
              onHint={setPointing}
              ready={arrived}
            />
          </>
        )}
      </div>
    </Section>
  );
}
