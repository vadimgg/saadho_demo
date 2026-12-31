import { Fragment, useRef } from 'react';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { cx } from '#lib/cx.js';
import { phrasesOf } from './phrases.js';
import { useVoice } from './useVoice.js';
import './vow-ink.css';
import './vow-declaration.css';

/** The phrases of each passage: every Hindi one says what the English one of the same number does. */
const SAID = [
  { hindi: [[3], [3, 4, 2]], english: ['free', 'free'] },
  { hindi: [[5, 2], [3, 3], [2, 2, 3]], english: ['free', 'free', 'free'] },
];

/** From one letter to the next, in the pace of someone who means it; no phrase is said faster than --least (vow-declaration.css). */
const LETTER_MS = 58;

/**
 * The declaration: the whole width in the clay of the Panchakshari page's mandala, the Hindi very large, its English under it, and nothing else. As one comes
 * to it each phrase takes its ink from its first letter to its last, as someone says it (useVoice); the English phrase that means it takes its
 * own in the same breath. When all is said the brush signs Gurudev's name.
 *
 * passages: [{ hindi, english }]; by: '– Gurudev Sri Anish', whose dash is the brush's two strokes here
 */
export function VowDeclaration({ passages, by }) {
  const lines = useRef([]);
  let n = 0;
  const parts = passages.map(({ hindi, english }, p) => {
    const meant = phrasesOf(english, SAID[p].english);
    return phrasesOf(hindi, SAID[p].hindi).map((said, i) => ({ said, meant: meant[i], at: n++ }));
  });
  const { isSaid, goOn, isThrough, mark } = useVoice(lines, n);

  const line = ({ at }, text, isMeaning) => (
    <Fragment key={at}>
      <span
        ref={isMeaning ? undefined : (el) => (lines.current[at] = el)}
        className="vow-declaration__line"
        style={{ '--takes': `${Math.round(parts.flat()[at].said.length * LETTER_MS)}ms` }}
        data-arrived={mark(at)}
        onTransitionEnd={isMeaning ? undefined : () => goOn(at)}
      >
        <span className={cx('vow-ink', isSaid(at) && 'is-said')}>{text}</span>
      </span>{' '}
    </Fragment>
  );

  return (
    <section className="vow-declaration" data-nav="dark" aria-labelledby="what-title">
      <figure className="container vow-declaration__words">
        <blockquote>
          {parts.map((phrases, p) => (
            <div key={p} className="vow-declaration__passage">
              <p className="vow-declaration__hindi" lang="hi">
                {phrases.map((phrase) => line(phrase, phrase.said))}
              </p>
              <p className="vow-declaration__english t-statement-m">{phrases.map((phrase) => line(phrase, phrase.meant, true))}</p>
            </div>
          ))}
        </blockquote>
        <StrokesAround as="figcaption" className="vow-declaration__by t-author" drawn={isThrough}>
          <span>{by.replace(/^–\s*/, '')}</span>
        </StrokesAround>
      </figure>
    </section>
  );
}
