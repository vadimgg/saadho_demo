import { useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useMediaQuery } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { LegendLines } from './LegendLines.jsx';
import { useLegendHint } from './useLegendHint.js';
import { useWindow } from './useWindow.js';
import { WindowStage } from './WindowStage.jsx';
import { shapeOf, widestOf } from './photoShape.js';
import './gallery-window-legend.css';

/** A place in the count as two figures at least ('03'), so the count keeps its width as it changes. */
const figure = (n) => String(n).padStart(2, '0');

/**
 * The window gallery with a legend, on the night. The stage is the window gallery's
 * (WindowStage, useWindow): one photo whole in the middle, in its light, the photos before and
 * after it as narrow slivers either side to the screen's edges; moving on, the next sliver
 * opens into its photo as the last closes into a sliver.
 *
 * The head stands at the column's start edge, as the legend under the stage does; as the
 * section arrives its title's lines rise one after another out of an invisible line, then the
 * line under it comes (LegendLines).
 *
 * Under the stage, one band across the column, as a plate's legend in a book. On the left, the
 * centre photo's legend: its label (a word or two naming the moment, small capitals in the
 * night's clay), its caption as its name, set large in the serif (the display's role), and
 * its sentence in the quieter ink. On the right, on the label's line, the count (03 / 06);
 * under it a stroke of the brush with the photo's place lit on it, a window of light one
 * count-th of its length; and under that the two round arrows, rimmed faintly in the night's
 * ink, the rim brightening and the arrow leaning on hover or focus, dimmed where the row ends.
 * An arrow hovered or focused lifts the sliver it would bring toward its light.
 *
 * Moving on, the legend changes as the photo comes: the old one drifts up a little and fades,
 * quickly; then the new label comes, the name's lines rise one after another, arriving as the
 * photo comes to rest, and its sentence follows. The count's figure changes in place, and the
 * light on the stroke glides to the photo's place with the windows. Every legend shares one
 * place, as tall as the tallest, so nothing under or beside it moves; a photo without a label,
 * a name or a sentence shows what it has, its name on the others' line. A hand holding the
 * stage (a finger, a trackpad) sets the legend aside until it lets go. As the band first comes
 * into view, its first legend comes in the same way and the stroke is painted on; reached
 * unseen, they are simply there. Reduced motion: nothing travels; the legend fades out and in,
 * the name whole, and the light on the stroke fades in at its new place.
 *
 * Layout: on a tablet and up, the legend from the column's start edge and the controls at its
 * end, the count level with the label. On a phone the legend takes the column, its name a size
 * smaller (the title's role, so it keeps to two lines or so), and the controls make one row
 * under it: the count over its stroke on the left, the arrows on the right.
 * The stage takes ←/→ (and Home/End) once focused, a finger drawn across it or a trackpad's
 * sideways swipe, and a tap on a sliver.
 * Few photos: one is the photo and its legend alone, with no controls; two, the centre and a
 * sliver. Many: twenty light a twentieth of the stroke, and only what is in sight is fetched.
 * None with a legend: the controls stand alone at the column's end.
 * Accessibility: the title and the names are read whole, from a hidden copy, while their lines
 * rise; only the centre photo's legend is read; the stage is a carousel named by the heading,
 * its centre a slide ("3 of 6"); the figures and the stroke are for the eye, and a polite live
 * region names the photo moved to once the stage settles (GalleryStatus).
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryWindowLegend({ id, eyebrow, title, intro, photos }) {
  const opening = useRef(null);
  const stage = useRef(null);
  const band = useRef(null);
  const count = photos.length;
  const many = count > 1;
  const shapes = useMemo(() => photos.map(shapeOf), [photos]);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const head = useArrival(opening);
  const { arrived, still } = useArrival(stage);
  // The band under the stage comes when it comes into view itself, so its first legend is seen
  // arriving (on a laptop it lies under the fold as the stage arrives)
  const legend = useArrival(band);
  const win = useWindow(stage, shapes);
  const { at, moving, told, step } = win;
  // A finger or a trackpad holding the stage (useWindow)
  const dragging = win.dragging ?? false;
  const atStart = at === 0;
  const atEnd = at === count - 1;
  const { hint, wayProps } = useLegendHint(atStart, atEnd);
  // The shape the stage's height is fitted to: its widest photo, a landscape at most
  const widest = widestOf(shapes);
  // Reached unseen, what stands under the stage is there at once, as the stage is, until the
  // reader first moves
  const unseen = legend.still && !moving && !dragging && told === null;
  // Any label keeps its line in every legend, so every name starts on one line
  const labelled = photos.some((photo) => photo.label);
  const legible = photos.some((photo) => photo.label || photo.caption || photo.text);

  return (
    <Section id={id} surface="night" column={false} className="gallery-window-legend">
      <div ref={opening} className="gallery-window-legend__opening" data-arrived={head.still ? 'still' : undefined}>
        <SectionHead
          className="gallery-window-legend__head"
          id={id}
          eyebrow={eyebrow}
          title={<LegendLines text={title} shown={head.arrived} rises={!reduced && !head.still} />}
        />
        {intro && <SectionIntro className={cx('gallery-window-legend__intro', head.arrived && 'is-shown')} intro={intro} />}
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
      <div ref={band} className="gallery-window-legend__band" data-arrived={unseen ? 'still' : undefined}>
        {legible && (
          <div className="gallery-window-legend__legends">
            {photos.map((photo, i) => {
              const shown = legend.arrived && !dragging && i === at;
              return (
                <div key={i} className={cx('gallery-window-legend__legend', shown && 'is-shown')} aria-hidden={!shown || undefined}>
                  {labelled && <p className="gallery-window-legend__label t-label">{photo.label}</p>}
                  {photo.caption && (
                    <p className="gallery-window-legend__name t-display">
                      <LegendLines text={photo.caption} shown={shown} rises={!reduced && !unseen} />
                    </p>
                  )}
                  {photo.text && <p className="gallery-window-legend__text t-lede">{photo.text}</p>}
                </div>
              );
            })}
          </div>
        )}
        {many && (
          <div className="gallery-window-legend__controls" style={{ '--at': at, '--count': count }}>
            <div className="gallery-window-legend__place" aria-hidden="true">
              <p className="gallery-window-legend__count t-label">
                <span key={at} className="gallery-window-legend__at arrive">
                  {figure(at + 1)}
                </span>
                <span className="gallery-window-legend__of"> / {figure(count)}</span>
              </p>
              <span className="gallery-window-legend__track">
                <Ornament className="gallery-window-legend__stroke" name="rule-l" stretch drawn={legend.arrived} />
                {/* Under reduced motion the light is drawn anew at each place, to fade in there */}
                <span key={reduced ? at : 'lit'} className={cx('gallery-window-legend__lit', legend.arrived && 'is-lit')}>
                  <Ornament className="gallery-window-legend__stroke" name="rule-l" stretch />
                </span>
              </span>
            </div>
            <div className="gallery-window-legend__ways">
              <StepButton className="gallery-window-legend__step" dir={-1} label="Previous" onClick={() => step(-1)} disabled={atStart} {...wayProps(-1)} />
              <StepButton className="gallery-window-legend__step" dir={1} label="Next" onClick={() => step(1)} disabled={atEnd} {...wayProps(1)} />
            </div>
          </div>
        )}
      </div>
      {many && <GalleryStatus photos={photos} told={told} />}
    </Section>
  );
}
