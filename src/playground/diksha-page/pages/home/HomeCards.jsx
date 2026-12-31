import { useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import '#sections/parts/deck.css';
import '#sections/parts/quiet-card.css';
import './home-cards.css';

/** So many cards, at most, come one after another. */
const IN_SIGHT = 3;

/**
 * The eight remembrances as cards in a row, leafed through as the voices on Panchakshari are (useDeck): on each a large sentence, and what it means at
 * its foot. The flame over it is put down as its card comes to be read, and stays: one sees how many one has been given.
 */
export function HomeCards({ id, heading, intro, items }) {
  const row = useRef(null);
  const cards = useRef([]);
  const [seen, setSeen] = useState(0);
  const { shown, controls } = useDeck(row, cards, items.length);
  const upTo = shown.lastIndexOf(true) + 1;
  if (upTo > seen) setSeen(upTo);
  return (
    <Section id={id} column={false} className="home-cards">
      <SectionHead id={id} title={heading} intro={intro} align="center" wide />
      <div ref={arrives}>
        <ol ref={row} className="deck no-bar home-cards__row" data-rises tabIndex={0} aria-labelledby={headingId(id)}>
          {items.map(({ first, rest }, i) => (
            <li key={first} ref={(el) => (cards.current[i] = el)} className="home-cards__card quiet-card" data-lights={Math.min(i, IN_SIGHT)}>
              <Ornament className="home-cards__flame" name="flame" drawn={i < seen} />
              <p className="home-cards__first t-statement-l">{first}</p>
              <p className="home-cards__rest t-body">{rest}</p>
            </li>
          ))}
        </ol>
      </div>
      {controls && <CarouselControls labels={items.map(({ first }) => first)} {...controls} />}
    </Section>
  );
}
