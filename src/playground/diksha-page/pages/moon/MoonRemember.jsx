import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useArrivals } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './moon-remember.css';

/**
 * The eight remembrances: each a sentence one can remember, large, and under it in small what it means. One can read the large ones alone. They stand by turns at the left and the
 * right, each a little lower than the one beside it, so one meets them one at a time; a stroke of the brush is laid over each as one comes to it.
 */
export function MoonRemember({ id, words }) {
  const items = useRef([]);
  const walk = useArrivals(items);
  return (
    <Section id={id} surface="sand" column={false} className="moon-remember">
      <SectionHead id={id} title={words.heading} intro={words.intro} align="center" className="moon-remember__head" />
      <ol className="moon-remember__list">
        {words.items.map(({ first, rest }, i) => (
          <li
            key={first}
            ref={(el) => (items.current[i] = el)}
            className={cx('moon-remember__one', i < walk.reached && 'is-come')}
            data-arrived={walk.mark(i)}
          >
            <Ornament className="moon-remember__stroke" name="rule-s" drawn={i < walk.reached} />
            <p className="moon-remember__first t-statement-l">{first}</p>
            <p className="moon-remember__rest t-body">{rest}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
