import { useCallback, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { HandLit } from './HandLit.jsx';
import { HandScene } from './HandScene.jsx';
import '#sections/Hero/page-hero.css';
import './hand-hero.css';

/**
 * The first screen: the site's centred hero (PageHero, `centre`: its parts, its sheet, its times), with a scene of its own where the photograph is, for PageHero
 * takes a photograph alone. The name stands there from the start, dim; the gold falls on it, it grows light, and then the line, the button and the facts come.
 * (On the site: PageHero is given a `scene`, and a name that waits for it.)
 */
export function HandHero({ words, know }) {
  const name = useRef(null);
  const [hasLanded, setHasLanded] = useState(false);
  const lands = useCallback(() => setHasLanded(true), []);
  return (
    <section className={cx('hero hero--centred hand-hero', hasLanded && 'has-landed')} aria-labelledby="hero-title" data-nav="dark">
      <div className="hero__media">
        <HandScene nameRef={name} onLands={lands} />
      </div>
      <div className="hero__shade hand-hero__shade" aria-hidden="true" />
      <div className="container hero__content">
        <div className="hero__copy">
          <h1 ref={name} id="hero-title" className="hero__title t-display">
            <HandLit className="hand-hero__name" isLit={hasLanded}>{words.heading}</HandLit>
          </h1>
          <p className="hero__lede t-body-l">
            <span className="hero__arrive">
              {words.lines.map((line, i) => (
                <span key={line}>
                  {i > 0 && ' '}
                  <span className="hand-hero__phrase">{line}</span>
                </span>
              ))}
            </span>
          </p>
          <div className="hero__ctas">
            <span className="hero__call" style={{ '--i': 0 }}>
              <Button href={words.button.to} iconAfter={<ArrowIcon />}>{words.button.label}</Button>
            </span>
          </div>
        </div>
        <div className="hero__strip">
          <FactStrip className="hand-hero__facts" facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))} align="centre" aria-label={know.heading} arrive />
        </div>
      </div>
    </section>
  );
}
