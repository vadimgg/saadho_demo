import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { withAccent } from '../../../lib/withAccent.jsx';
import { Emblem } from '../../icons/Emblem.jsx';
import { StepButton } from '../../StepButton.jsx';
import { Lamplight } from '../Lamplight.jsx';
import { GoldDust } from '../GoldDust.jsx';
import { Section } from '../Section.jsx';
import { Lines } from '../Lines.jsx';
import { SectionHead, headingId } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import { useDeck } from '../useDeck.js';
import './list-carousel.css';

/**
 * A list as a carousel on the night: each experience its emblem large in a lamp's light
 * with its name in gold and its sentence under it, laid in a row (useDeck) which the reader
 * leafs through with a finger as with any carousel: the row follows the finger and
 * snaps to each. On a phone one stands in the light at a time; on a tablet
 * two, and on a laptop three side by side, with the fourth waiting in the margin. The emblems
 * are painted on once, as the row comes into view, and stay painted as it is leafed through.
 * Those in view are lit. As the row moves, each experience follows the finger: it comes up as
 * it enters the page's column, its figure growing to its size and its words drifting in a
 * little behind it, and goes down the same way as it leaves (list-carousel.css); one waiting
 * in the margin is dim, and fades out at the screen's edge.
 *
 * Under the row, a dot for each experience between two arrows (for a mouse): the dots of
 * those in view drawn out in gold, and touching one brings it to the start of the row. The
 * row is a scroller of its own (touch, a trackpad, or the arrow keys once it has focus), so
 * the page's own scroll is never taken over. Then the closing words and the call.
 * Takes the list kind's props (programContent.js); an item's `name` heads it, and without one its sentence is alone.
 * Archive: only figure 'gold' with `glow` is live (components/program/sections.js). The 'emblem'
 * (default) and 'painting' figures, glow off, and `ground`/`groundBlend` serve the archived
 * carousel, painted and gold-on-teal lists (src/archive/program/list/designs.js).
 * figure: what stands in the light, 'emblem' (the default); 'painting', the item's painted
 * icon, brushed on as it arrives as the emblem is painted; or 'gold', its icon brushed in gold,
 * brushed on the same way with a warm glow of its own; an item without one keeps its emblem.
 * glow: with figure 'gold', the icon gives off light, as the client's lit icons do: a soft
 * orange halo round its strokes, in place of the lamp's pool, and gold dust drifting in it
 * (GoldDust); and behind the row, one cloud of mist across its places, which stays still as
 * the experiences pass over it.
 * ground, groundBlend: a texture (its src) laid on the night, and how it meets the page
 * (Section's).
 */
export function ListCarousel({ id, eyebrow, title, titleEm, intro, items, outro, cta, figure = 'emblem', glow = false, ground, groundBlend }) {
  const row = useRef(null);
  const slides = useRef([]);
  const seen = useInView(row, 0.4);
  const { shown, ready, atStart, atEnd, step, goTo } = useDeck(row, slides, items.length);
  const gold = figure === 'gold';
  const glowing = gold && glow;

  return (
    <Section id={id} surface="night" column={false} ground={ground} groundBlend={groundBlend} className={cx('list-carousel', gold && 'list-carousel--gold', glowing && 'list-carousel--glow')}>
      <SectionHead className="list-carousel__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <div className="list-carousel__stage">
        {glowing && <div className="list-carousel__mist" aria-hidden="true" />}
        <ol ref={row} className={cx('list-carousel__row', seen && 'is-seen')} tabIndex={0} aria-labelledby={headingId(id)}>
          {items.map((item, i) => {
            const lit = seen && Boolean(shown[i]);
            const painting = figure === 'painting' || gold ? item[figure] : undefined;
            const picture = painting && (
              <img className={cx('list-carousel__painting', gold && 'list-carousel__painting--gold')} src={painting} alt="" aria-hidden="true" decoding="async" />
            );
            return (
              <li key={i} ref={(el) => (slides.current[i] = el)} className={cx('list-carousel__slide', lit && 'is-lit')}>
                {(painting || item.emblem) && (
                  <span className="list-carousel__light">
                    {!glowing && <Lamplight lit={lit} />}
                    {/* lit, its glow wraps it, so the bloom is brushed on with it but not cut by
                        the sweep's mask at its box */}
                    {painting ? (
                      glowing ? <span className="list-carousel__glow">{picture}</span> : picture
                    ) : (
                      <Emblem className="list-carousel__emblem" name={item.emblem} drawn={seen} />
                    )}
                    {painting && glowing && <GoldDust lit={lit} seed={i} />}
                  </span>
                )}
                {item.name && <h3 className="list-carousel__name t-heading-l">{withAccent(item.name, item.lead, 'list-carousel__lead')}</h3>}
                <p className="list-carousel__text t-body-l">{item.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
      {/* Held in its place, unseen, until the sheets have been seen once, so it never pushes the
          page down when it comes (the reader may already be below it) */}
      {(!ready || !(atStart && atEnd)) && (
        <div className={cx('list-carousel__controls', !ready && 'is-pending')} aria-hidden={ready ? undefined : 'true'}>
          <StepButton dir={-1} label="Previous" onClick={() => step(-1)} disabled={atStart} />
          <div className="list-carousel__dots">
            {items.map((item, i) => (
              <button
                key={i}
                type="button"
                className={cx('list-carousel__dot', shown[i] && 'is-current')}
                aria-current={shown[i] ? 'true' : undefined}
                aria-label={item.name ?? item.text}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <StepButton dir={1} label="Next" onClick={() => step(1)} disabled={atEnd} />
        </div>
      )}
      {outro && <p className="list-carousel__outro t-highlight"><Lines value={outro} /></p>}
      {cta && <SectionCta cta={cta} />}
    </Section>
  );
}
