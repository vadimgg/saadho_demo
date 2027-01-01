import { useRef } from 'react';
import { useArrival, useArrivals } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { DkSpoken } from './DkSpoken.jsx';
import './dk-lit.css';

/**
 * The eight remembrances, each sentence grown light as one comes to it: under the heading they come down one to the left and one to the right, each a sentence and what it
 * means. A sentence stands there dim, to be read; as it is reached a light goes out from its beginning, gold at first, until all of it is in the section's own ink, once, and it stays.
 * The photograph, if there is one, is dim until one comes to it, and then lights.
 *
 * words:   words.remember
 * photo:   { src, width, height, position?, positionNarrow? } or nothing: without one the section begins with its heading, and is finished so
 * form:    how the photograph stands (with a `photo`):
 *          'band' (default): over the whole width at the top, its upper edge straight, its foot going out into the ground (the words begin in its dark lower part);
 *          'middle': in the middle of the night, 54vw wide (at most 52rem), no edge: its own black lies on the night with `mix-blend-mode: lighten` and it thins out on all
 *                    sides. It wants a photograph on black, and nothing between it and the ground that makes a layer of its own
 * surface: 'night' (default) or 'deep', 'sand', 'paper': the ground it stands on. 'night' is the page's night, --night-painted, so it meets another night with no edge;
 *          'deep' is the same night, deepening as one goes down to the darkest place of the page at the eighth sentence (with the black share `--dk-night-deep`, 34%: set it
 *          on the page if it is to be another, and the next section, DkInitiation `from="deep"`, begins in that same place). The gold is made for the night
 * size:    'large': the sentences a step larger (t-title-s) in a list a little wider
 */
export function DkLit({ words, photo, form = 'band', surface = 'night', size }) {
  const isDark = surface === 'night' || surface === 'deep';
  const landed = useRef(null);
  const items = useRef([]);
  const { arrived, mark } = useArrival(landed, 0.2);
  const walk = useArrivals(items);
  return (
    <Section id="remember" surface={isDark ? 'night' : surface} column={false} className={cx('dk-lit', isDark && 'dk-lit--dark', size === 'large' && 'dk-lit--large', surface === 'deep' && 'dk-lit--deep', photo && `dk-lit--photo dk-lit--${form}`)} style={photo && { '--dk-lit-pos': photo.position, '--dk-lit-pos-narrow': photo.positionNarrow ?? photo.position, '--dk-lit-ratio': photo.height / photo.width }}>
      {photo && (
        <div ref={landed} className={cx('dk-lit__photo', arrived && 'is-lit')} data-arrived={mark} aria-hidden="true">
          <img src={photo.src} srcSet={photo.srcSet} sizes={photo.srcSet && '100vw'} alt="" width={photo.width} height={photo.height} loading="lazy" decoding="async" />
        </div>
      )}
      <SectionHead className="dk-lit__head" id="remember" eyebrow={words.intro} title={words.heading} align="center" mark={<TitleMark name="rule-m" />} />
      <ol className="dk-lit__list">
        {words.items.map(({ first, rest }, i) => (
          <li key={first} ref={(el) => (items.current[i] = el)} className="dk-lit__item" style={{ '--n': i + 1 }} data-arrived={walk.mark(i)}>
            <DkSpoken className={size === 'large' ? 't-title-s' : 't-statement-l'} isLit={i < walk.reached}>{first}</DkSpoken>
            <p className="dk-lit__rest t-body">{rest}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
