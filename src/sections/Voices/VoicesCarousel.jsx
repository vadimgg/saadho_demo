import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import './voices-carousel.css';

/**
 * What seekers who have walked the sadhana say of it, as a carousel on the sand: each voice a
 * card, an opening quotation mark over its words in the body's paragraph face and under them the speaker's name in small clay
 * capitals after a dot, laid in a row (useDeck) that the reader leafs through with a finger, a
 * trackpad or the arrow keys once it has focus; the row snaps to each. One card at a phone's
 * width, two from a tablet's. Under the row a dot for each voice between two arrows (for a
 * mouse): those in view drawn out, and touching one brings that voice to the start of the row.
 * A quote in Devanagari is set in its own face (`lang`). Same props as the kind's typedef
 * (pages/program/programContent.js).
 */
export function VoicesCarousel({ id, eyebrow, title, titleEm, items }) {
  const row = useRef(null);
  const cards = useRef([]);
  const { shown, ready, atStart, atEnd, step, goTo } = useDeck(row, cards, items.length);
  return (
    <Section id={id} surface="sand" column={false} className="voices-carousel">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} align="center" />
      <ol ref={row} className="voices-carousel__row" tabIndex={0} aria-label={title}>
        {items.map((v, i) => (
          <li key={i} ref={(el) => (cards.current[i] = el)} className="voices-carousel__card">
            <figure>
              <QuoteIcon className="voices-carousel__icon" />
              <blockquote className="voices-carousel__quote t-body" lang={v.lang}>
                {v.text}
              </blockquote>
              <figcaption className="voices-carousel__name t-label">{v.name}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
      {/* Held in its place, unseen, until the cards have been seen once, so it never pushes the page down */}
      {(!ready || !(atStart && atEnd)) && (
        <div className={cx('voices-carousel__controls', !ready && 'is-pending')} aria-hidden={ready ? undefined : 'true'}>
          <button type="button" className="voices-carousel__step voices-carousel__step--back" onClick={() => step(-1)} disabled={atStart} aria-label="Previous">
            <ArrowIcon />
          </button>
          <div className="voices-carousel__dots">
            {items.map((v, i) => (
              <button
                key={i}
                type="button"
                className={cx('voices-carousel__dot', shown[i] && 'is-current')}
                aria-current={shown[i] ? 'true' : undefined}
                aria-label={v.name}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button type="button" className="voices-carousel__step" onClick={() => step(1)} disabled={atEnd} aria-label="Next">
            <ArrowIcon />
          </button>
        </div>
      )}
    </Section>
  );
}

export default island(VoicesCarousel);
