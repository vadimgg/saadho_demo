import { useCallback, useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { GalleryCount } from './GalleryCount.jsx';
import { CLOSE, LOOSE, layCluster, pagesOf } from './indexCluster.js';
import { useIndexLight } from './useIndexLight.js';
import { useIndexPages } from './useIndexPages.js';
import { shapeOf } from './photoShape.js';
import './gallery-index.css';

// Prototype: what a screen reader hears of the pages (the count's arrows, and a page turned
// with the photo chosen on it), until the content carries these words as it does `earlier`
// and `later`
const PAGE_STEPS = ['Previous page', 'Next page'];
const pageSaid = (n, of, name) => `Page ${n} of ${of}: ${name}`;

/** What a photo is called: its caption, or its label; with neither, what it shows. */
const nameOf = (photo) => photo.caption || photo.label || photo.alt;

/**
 * A photo as the index shows it: whole in its own shape, lit or waiting unlit, under a veil of
 * the night until the section arrives and while its page is not on show.
 */
function Glimpse({ photo, veiled, still }) {
  return (
    <span className="gallery-index__glimpse">
      <Photo className="gallery-index__photo" photo={photo} />
      <span className={cx('gallery-index__veil', veiled && 'is-veiled')} data-arrived={still ? 'still' : undefined} aria-hidden="true" />
    </span>
  );
}

/**
 * A gallery as an index of the night: a page of a few large photos as a loose cluster on the
 * night and, with them, an index of their names; choosing one brings its photo into the light,
 * as a lamp carried among them.
 *
 * Pages: the photos are large, so they come a few at a time: pages of three or four, as even as
 * they can be (six are two of three, seven four and three, twenty five of four; five, which
 * can't be, three and two: never a last page of one), each a cluster of its photos with the
 * index of their names. Under the index a quiet count of the pages (01 / 02) between the brush
 * arrows turns them (GalleryCount); four photos or fewer are one page, with no count. The page
 * on show is the chosen photo's (useIndexPages): a page turned in chooses its first photo.
 *
 * The cluster: every photo whole in its own shape, all about one size (a portrait narrower and
 * taller than a landscape), in two columns, the one beside the index starting higher, a gap of
 * night between them (indexCluster.js lays each page from its shapes). Every page lies on one
 * stage as tall as the tallest page, so nothing round it moves as the pages turn. The index: an
 * entry for each photo of the page, in order: a small brush dot, its caption in the serif and,
 * under it, its label in small capitals. A photo without a caption is named by its label; one
 * with neither by what it shows (its alt), in the quieter sans, as a description rather than a
 * name.
 *
 * The light: one photo is chosen. It stands in its light, lifted a breath off the night, in a
 * lamp's warm pool that shows in the gaps round it; its dot is lit in the section's accent, its
 * name in the full ink, and its sentence opens under its name. The others wait unlit
 * (--index-unlit), their names quieter. A mouse resting on a name or a photo chooses it, as do
 * focus on a name, a click or a tap (useIndexLight); the light passes from one to the next over
 * the token durations. Arrival: when the photos first come into view, the night's veil lifts
 * off the first page's photos and they come into their light one after another, the index's
 * dots put down with them; after a pause all but the first settle back. Reached unseen, it is
 * simply there. A page turning: its photos go down into the night and out, then the next
 * page's come up out of it into their light one after another, the first in its lamplight, as
 * the names cross-fade. Reduced motion: nothing lifts or unfolds; the arrival comes as one,
 * and a turn is a plain cross-fade, the changes of light kept.
 *
 * Layout (a container query on the section): where both fit (from a small laptop up), the head,
 * then the cluster on the left across most of the width, the photos laid loose, and the index
 * on the right from the same top line, the first photo beside the first name, the count under
 * the names. Narrower (tablets, phones), the photos lead: the cluster across the column, each
 * photo as large as its column allows, and under it, small, only the chosen photo's name (and
 * its sentence), in a place as tall as the longest, then the count; there a tap on a photo
 * chooses it, and a finger swept across the photos turns the page (as on a touch screen
 * beside the index).
 * Few or many: one photo stands alone across the middle; two side by side; three or four in
 * their two columns; more turn in pages of three or four, twenty in five.
 * Accessibility: the photos keep their alt; the names are buttons named by their captions, each
 * opening its sentence (aria-expanded), one stop in the tab order (the chosen name's): ↑/↓
 * move between them, on across a page's end, so the pages turn under the keys; Home and End to
 * the page's ends; then Tab to the count's arrows. The pages not on show are inert.
 * A polite live region says a page has turned and which photo is chosen on it ('Page 2 of 2:
 * Lost in the Kirtan'). The photos are not links and open nothing (no pointer).
 * Takes the gallery kind's props (src/sections/Gallery/gallery.js, `read`).
 */
export function GalleryIndex({ id, eyebrow, title, titleEm, intro, photos }) {
  // The photos arrive as the stage's top comes up the screen, however tall it is (useArrivals,
  // with the stage as its one item: useArrival would wait for a share of a tall one to show)
  const stage = useRef(null);
  const arriving = useRef([]);
  const staged = useCallback((el) => {
    stage.current = el;
    arriving.current[0] = el;
  }, []);
  const buttons = useRef([]);
  const { reached, still: unseen } = useArrivals(arriving);
  const arrival = { arrived: reached > 0, still: Boolean(unseen[0]) };
  const pages = useMemo(() => pagesOf(photos.length), [photos.length]);
  const { chosen, phase, choose, pointing, onKeyDown } = useIndexLight(photos.length, pages, arrival, stage, buttons);
  const { page, turn, turned, swipe } = useIndexPages(pages, chosen, choose);
  // Each page laid both ways (close under the index, loose beside it: the CSS takes the one its
  // layout shows), and the stage as tall as the tallest page either way
  const lays = useMemo(() => {
    const shapes = photos.map(shapeOf);
    return pages.map(({ from, to }) => {
      const own = shapes.slice(from, to);
      return { shapes: own, close: layCluster(own, CLOSE), loose: layCluster(own, LOOSE) };
    });
  }, [photos, pages]);
  const tallest = (way) => Math.max(...lays.map((lay) => lay[way].height));
  const dark = phase === 'dark';
  // Reached unseen, the arrival is shown at once; the turns after it are seen
  const still = arrival.still && !turned.turns;

  return (
    <Section id={id} surface="night" column={false} className="gallery-index">
      <div className="gallery-index__frame" data-phase={phase}>
        <div className="gallery-index__spread">
          <SectionHead className="gallery-index__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
          <div ref={staged} className="gallery-index__stage" style={{ '--close-h': tallest('close'), '--loose-h': tallest('loose') }} {...swipe}>
            {pages.map(({ from }, p) => (
              <div key={p} className={cx('gallery-index__cluster', p === page && 'is-current')} inert={p !== page}>
                {lays[p].shapes.map((shape, k) => {
                  const i = from + k;
                  const close = lays[p].close.places[k];
                  const loose = lays[p].loose.places[k];
                  return (
                    // Resting on a photo (or a click, a tap) chooses it, as its name does; the
                    // names are the control for the keyboard, so the photo itself takes no focus
                    <div
                      key={i}
                      className={cx('gallery-index__place', i === chosen && 'is-chosen')}
                      style={{
                        '--close-x': close.x,
                        '--close-y': close.y,
                        '--close-w': close.w,
                        '--loose-x': loose.x,
                        '--loose-y': loose.y,
                        '--loose-w': loose.w,
                        '--shape': shape,
                        '--i': k,
                      }}
                      onClick={() => choose(i)}
                      {...pointing(i)}
                    >
                      <span className="gallery-index__lamp">
                        <Lamplight lit={i === chosen && !dark} />
                      </span>
                      <Glimpse photo={photos[i]} veiled={dark || p !== page} still={still} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="gallery-index__index" onKeyDown={onKeyDown}>
            <div className="gallery-index__leaves">
              {pages.map(({ from, to }, p) => (
                <ol key={p} className={cx('gallery-index__leaf', p === page && 'is-current')} start={from + 1} inert={p !== page}>
                  {photos.slice(from, to).map((photo, k) => {
                    const i = from + k;
                    // Named by its caption, or its label; or, with neither, by what it shows,
                    // read in the sans as a description. A label under the caption only where
                    // it names it
                    const named = photo.caption || photo.label;
                    const voice = named ? 't-statement-m' : 't-body-s';
                    const label = photo.caption && photo.label;
                    const open = i === chosen;
                    const nameId = `${id}-glimpse-${i + 1}`;
                    return (
                      <li key={i} className={cx('gallery-index__entry', named && 'gallery-index__entry--named', open && 'is-chosen')} style={{ '--i': k }} {...pointing(i)}>
                        <button
                          ref={(el) => (buttons.current[i] = el)}
                          type="button"
                          className="gallery-index__name"
                          // One stop in the tab order, the chosen name; the arrow keys move
                          // among the rest (useIndexLight)
                          tabIndex={open ? 0 : -1}
                          aria-labelledby={nameId}
                          aria-describedby={label ? `${nameId}-label` : undefined}
                          aria-expanded={photo.text ? open : undefined}
                          aria-controls={photo.text ? `${nameId}-more` : undefined}
                          onFocus={() => choose(i)}
                          onClick={() => choose(i)}
                        >
                          {/* In the name's role, so it stands on the middle of its first line;
                              the dot put down as the section arrives (at once, unseen), its
                              colour changing with the light ever after */}
                          <span className={cx('gallery-index__mark', voice)} aria-hidden="true">
                            <span className="gallery-index__dot" data-arrived={arrival.still ? 'still' : undefined}>
                              <Ornament name="dot" drawn={!dark} />
                            </span>
                          </span>
                          <span id={nameId} className={cx('gallery-index__caption', voice)}>
                            {nameOf(photo)}
                          </span>
                          {label && (
                            <span id={`${nameId}-label`} className="gallery-index__label t-label">
                              {label}
                            </span>
                          )}
                        </button>
                        {photo.text && (
                          <div id={`${nameId}-more`} className="gallery-index__more" inert={!open}>
                            <div className="gallery-index__more-inner">
                              <p className="gallery-index__text t-body-s">{photo.text}</p>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              ))}
            </div>
            {pages.length > 1 && (
              <GalleryCount
                className="gallery-index__count"
                at={page}
                count={pages.length}
                onStep={turn}
                atStart={page === 0}
                atEnd={page === pages.length - 1}
                labels={PAGE_STEPS}
              />
            )}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {turned.turns && photos[turned.at] ? pageSaid(turned.page + 1, pages.length, nameOf(photos[turned.at])) : ''}
          </p>
        </div>
      </div>
    </Section>
  );
}
