import { useCallback, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useFocusCount } from '#lib/hooks.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { RequestButton } from '../../given/RequestButton.jsx';
import wide from './paint/wide.webp';
import wideAlone from './paint/wide-alone.webp';
import wideTwo from './paint/wide-two.webp';
import wideLight from './paint/wide-light.webp';
import tall from './paint/tall.webp';
import tallAlone from './paint/tall-alone.webp';
import tallTwo from './paint/tall-two.webp';
import tallLight from './paint/tall-light.webp';
import './place-gather.css';

/* A screen higher than it is wide has a painting of its own, the two nearest closer to him (place-gather.css places both) */
const TALL = '(max-aspect-ratio: 4/5)';
/* One over another, each as it is seen before one's eyes are used to more: they go from above, until all of it is there. The light lies over all */
const STATES = [
  { name: 'all', wide, tall },
  { name: 'two', wide: wideTwo, tall: tallTwo },
  { name: 'alone', wide: wideAlone, tall: tallAlone },
  { name: 'light', wide: wideLight, tall: tallLight },
];
/* Where a mark counts as passed: in the middle of the screen */
const middle = () => window.innerHeight / 2;

/**
 * The Guru knows when you are ready: one painting that stays while one scrolls through the three sentences.
 *   1  his light comes up in the dark, and he sits in it
 *   2  one's eyes grow used to the dark: others sit round him and have sat there all the time, the nearest seen first
 *   3  the light comes to lie on the one seat among them that is free, and under it is the request
 *
 * What is lit stays lit, also on the way up; the sentence is the one that belongs to where one is. Only light changes and nothing moves, so with reduced motion
 * it is the same.
 *
 * words: words.guru;  request: words.request
 */
export function PlaceGather({ id, words, request }) {
  const marks = useRef([]);
  const at = useFocusCount(marks, useCallback(middle, []));
  const [lit, setLit] = useState(0);
  if (at > lit) setLit(at);
  const says = [words.lead, words.text, words.closing];
  const now = Math.max(at, 1);

  return (
    <section id={id} className="place-gather" aria-labelledby={headingId(id)} data-nav="dark" data-lit={lit}>
      {says.map((text, i) => <span key={text} ref={(el) => (marks.current[i] = el)} className="place-gather__mark" style={{ '--i': i }} />)}
      <div className="place-gather__stage">
        <div className="place-gather__painting" aria-hidden="true">
          {STATES.map(({ name, wide, tall }) => (
            <picture key={name}>
              <source media={TALL} srcSet={tall.src} />
              <img className={`place-gather__${name}`} src={wide.src} alt="" decoding="async" />
            </picture>
          ))}
        </div>
        <div className="container place-gather__words">
          <h2 id={headingId(id)} className="t-title">{words.heading}</h2>
          <div className="place-gather__says">
            {says.map((text, i) => <p key={text} className={cx('place-gather__say t-statement-m', i !== 1 && 'place-gather__say--gold', now === i + 1 && 'is-now')}>{text}</p>)}
          </div>
        </div>
        {/* By the keyboard one may come to it before it is there: then one is taken to where it is */}
        <div className={cx('place-gather__ask', now === says.length && 'is-now')} onFocus={() => now < says.length && marks.current.at(-1).scrollIntoView({ behavior: 'instant', block: 'start' })}>
          <RequestButton words={request} />
        </div>
      </div>
    </section>
  );
}
