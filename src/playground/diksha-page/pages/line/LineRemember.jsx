import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import { useReadCount } from './useReadCount.js';
import './line-remember.css';

/** A title whose last two words are set apart in the accent: { title, titleEm }. */
const withLastTwo = (heading) => {
  const [, title, titleEm] = heading.match(/^(.*) (\S+ \S+)$/);
  return { title, titleEm };
};

/**
 * The eight remembrances pass beside Gurudev, who stays where he is. Each waits as a faint impression and comes into its ink as one reaches it, once.
 * On a phone he stands above them.
 */
export function LineRemember({ heading, intro, items }) {
  const list = useRef([]);
  const read = useReadCount(list);
  return (
    <Section id="remember" column={false} className="line-remember">
      <div className="line-remember__layout">
        <SectionHead id="remember" {...withLastTwo(heading)} intro={intro} className="line-remember__head" />
        <div className="line-remember__side">
          <div className="line-remember__frame">
            <Photo photo={photoOf('garden-satsang', '67% 0%')} sizes="(min-width: 64rem) 60rem, 150vw" />
          </div>
        </div>
        <ol className="line-remember__items">
          {items.map(({ first, rest }, i) => (
            <li key={first} ref={(el) => (list.current[i] = el)} className={cx('line-remember__item', i < read && 'is-read')}>
              <p className="line-remember__first t-heading-l">{first}</p>
              <p className="line-remember__rest t-body">{rest}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
