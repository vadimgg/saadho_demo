import { useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import '#sections/parts/deck.css';
import '#sections/parts/quiet-card.css';
import './dk-remember.css';

/**
 * The eight remembrances as cards in a row, leafed through as the voices on Panchakshari are (useDeck): on each a large sentence, and what it means at its foot.
 * (HomeCards of the `home` design, without its flames.)
 *
 * words:   words.remember
 * surface: 'paper' (default), 'sand' or 'night': the ground it stands on
 */
export function DkRemember({ words, surface = 'paper' }) {
  const { heading, intro, items } = words;
  const row = useRef(null);
  const cards = useRef([]);
  const { controls } = useDeck(row, cards, items.length);
  return (
    <Section id="remember" surface={surface} column={false} className="dk-remember">
      <SectionHead id="remember" title={heading} intro={intro} align="center" wide />
      <div ref={arrives}>
        <ol ref={row} className="deck no-bar dk-remember__row" data-rises tabIndex={0} aria-labelledby={headingId('remember')}>
          {items.map(({ first, rest }, i) => (
            <li key={first} ref={(el) => (cards.current[i] = el)} className="dk-remember__card quiet-card" data-lights={Math.min(i, 3)}>
              <p className="dk-remember__first t-statement-l">{first}</p>
              <p className="dk-remember__rest t-body">{rest}</p>
            </li>
          ))}
        </ol>
      </div>
      {controls && <CarouselControls labels={items.map(({ first }) => first)} {...controls} />}
    </Section>
  );
}
