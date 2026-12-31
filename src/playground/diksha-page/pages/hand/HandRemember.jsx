import { useRef } from 'react';
import { useArrival, useArrivals } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { HandLit } from './HandLit.jsx';
import { picture } from './pictures.js';
import './hand-remember.css';

const PHOTO = picture('glimpse-offering');

/**
 * The eight remembrances: where the gold has landed. The foot of the first screen's photograph lies over the whole width, the gold on the stone among
 * flowers, and goes out into the night. Under it the eight come down, one to the left and one to the right, each a sentence and what it means; as one comes to it, the
 * sentence grows light as the name did, once.
 */
export function HandRemember({ words }) {
  const landed = useRef(null);
  const items = useRef([]);
  const { arrived, mark } = useArrival(landed, 0.2);
  const walk = useArrivals(items);
  return (
    <Section id="remember" surface="night" column={false} className="hand-remember">
      <div ref={landed} className={cx('hand-remember__landed', arrived && 'is-lit')} data-arrived={mark}>
        {/* The first screen's photograph has said what it shows */}
        <img src={PHOTO.src} alt="" width={PHOTO.width} height={PHOTO.height} loading="lazy" decoding="async" />
      </div>
      <SectionHead className="hand-remember__head" id="remember" eyebrow={words.intro} title={words.heading} align="center" mark={<TitleMark name="rule-m" />} />
      <ol className="hand-remember__list">
        {words.items.map(({ first, rest }, i) => (
          <li key={first} ref={(el) => (items.current[i] = el)} className="hand-remember__item" style={{ '--n': i + 1 }} data-arrived={walk.mark(i)}>
            <HandLit as="p" from="start" className="t-statement-l" isLit={i < walk.reached}>{first}</HandLit>
            <p className="hand-remember__rest t-body">{rest}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
