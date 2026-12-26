import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { withAccent } from '#lib/withAccent.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { GoldDust } from '#sections/parts/GoldDust.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { Lines } from '#sections/parts/Lines.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import '#sections/parts/deck.css';
import './list-carousel.css';

/**
 * A list as a carousel on the night: each experience its icon, brushed in gold and giving off
 * light (a soft orange halo round its strokes, gold dust drifting in it: GoldDust), with its name in
 * gold and its sentence under it, laid in a row (useDeck) which the reader leafs through with a
 * finger: the row follows the finger and snaps to each. On a phone one stands in the light at a
 * time; on a tablet two, and on a laptop three side by side, with the fourth waiting in the margin.
 * The icons are brushed on once, as the row comes into view, and stay as it is leafed through. As
 * the row moves, each experience follows the finger: it comes up as it enters the page's column,
 * its icon growing to its size and its words drifting in a little behind it, and goes down the
 * same way as it leaves (list-carousel.css); one waiting in the margin is dim, and fades out at the
 * screen's edge. Behind the row, one cloud of mist, which stays still as they pass over it.
 *
 * Under the row, a dot for each experience between two arrows (CarouselControls). The row is a
 * scroller of its own (touch, a trackpad, or the arrow keys once it has focus), so the page's own
 * scroll is never taken over. Then the closing words and the call.
 */
export function ListCarousel({ id, eyebrow, title, titleEm, intro, items, outro, cta }) {
  const row = useRef(null);
  const slides = useRef([]);
  const seen = useInView(row, 0.4);
  const { shown, ready, atStart, atEnd, step, goTo } = useDeck(row, slides, items.length);

  return (
    <Section id={id} surface="night" column={false} className="list-carousel">
      <SectionHead className="list-carousel__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <div className="list-carousel__stage">
        <div className="list-carousel__mist" aria-hidden="true" />
        <ol ref={row} className={cx('deck list-carousel__row', seen && 'is-seen')} tabIndex={0} aria-labelledby={headingId(id)}>
          {items.map((item, i) => {
            const lit = seen && Boolean(shown[i]);
            return (
              <li key={i} ref={(el) => (slides.current[i] = el)} className={cx('list-carousel__slide', lit && 'is-lit')}>
                {item.icon && (
                  <span className="list-carousel__light" aria-hidden="true">
                    {/* Its glow wraps it, so it is brushed on with it but not cut by the sweep's mask */}
                    <span className="list-carousel__glow">
                      <img className="list-carousel__icon" src={item.icon} alt="" decoding="async" />
                    </span>
                    <GoldDust lit={lit} seed={i} />
                  </span>
                )}
                {item.name && <h3 className="list-carousel__name t-heading-l">{withAccent(item.name, item.lead, 'list-carousel__lead')}</h3>}
                <p className="list-carousel__text t-body-l">{item.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
      {(!ready || !(atStart && atEnd)) && (
        <CarouselControls
          className="list-carousel__controls"
          labels={items.map((item) => item.name ?? item.text)}
          isOn={(i) => shown[i]}
          onStep={step}
          onGo={goTo}
          atStart={atStart}
          atEnd={atEnd}
          pending={!ready}
        />
      )}
      {outro && <p className="list-carousel__outro t-highlight"><Lines value={outro} /></p>}
      {cta && <SectionCta cta={cta} />}
    </Section>
  );
}

export default island(ListCarousel);
