import { Fragment, useMemo, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView, useReadTo } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import './prose-kindle.css';

/**
 * The words of `text` as paragraphs of words, in quotation marks, each word with its place
 * along the whole voice (k, 0 at the first word to 1 at the last), which is when it kindles.
 */
function kindleWords(text) {
  const paras = text
    .split('\n')
    .map((p) => p.trim().split(/\s+/).filter(Boolean))
    .filter((p) => p.length > 0);
  const count = paras.reduce((n, p) => n + p.length, 0);
  let at = 0;
  return paras.map((words, p) =>
    words.map((word, i) => {
      const first = p === 0 && i === 0;
      const last = p === paras.length - 1 && i === words.length - 1;
      const k = count > 1 ? at++ / (count - 1) : 0;
      return { text: `${first ? '“' : ''}${word}${last ? '”' : ''}`, k };
    }),
  );
}

// Where the reader is reading, as a share of the screen's height: a little above the middle,
// where the words have all been lit by the time his name reaches it (the words' range,
// prose-kindle.css)
const READING_LINE = 0.55;

/**
 * Prose as a vigil: MahaShivRatri is kept awake through the night, so the invitation is set
 * in the dark, and Gurudev's words are lit one by one, as lamps are lit along a row. They are
 * set large, at the title's size, from one edge, as a page of a book is, rather than on the
 * letter's axis, so they are the section's figure. Each word stands as an ember until the
 * reading reaches it, then catches: a moment of gold, then the cream of the words (driven by
 * the scroll where the browser can, so the words keep pace with the reader; elsewhere they
 * catch one after another as they come into view). Once his name is reached the diya over
 * them, faintly drawn until then, is painted and lit, its light comes up behind the words,
 * and the sacred line is written. On a laptop the head stays beside the words as they are
 * read (a container query), as a book's running head does. Same props as ProsePlain.
 *
 * The words are its own, not Quote's: they are kindled word by word, and set larger than
 * Quote's roles go.
 */
export function ProseKindle({ id, eyebrow, title, lede, quote, body, coda, emblem, invocation }) {
  const wordsRef = useRef(null);
  const nameRef = useRef([]);
  // Where the scroll can't drive them, the words catch in turn once most of them are in view
  const seen = useInView(wordsRef, 0.6);
  // The lamp is lit once the reading has reached his name, after the last word
  const lit = useReadTo(nameRef, READING_LINE);
  const paras = useMemo(() => (quote ? kindleWords(quote.text) : []), [quote]);

  return (
    <Section id={id} surface="night" column={false} className="prose-kindle">
      <div className="prose-kindle__spread">
        <div className="prose-kindle__grid">
          <SectionHead
            className="prose-kindle__head"
            id={id}
            eyebrow={eyebrow}
            title={title}
            intro={lede}
          />
          <div className="prose-kindle__leaf">
            {quote && (
              <div className="prose-kindle__voice">
                <Lamplight className="prose-kindle__light" lit={lit} />
                {emblem && <Emblem className="prose-kindle__diya" name={emblem} drawn={lit} ghost />}
                <figure className="prose-kindle__figure">
                  <blockquote ref={wordsRef} className={cx('prose-kindle__words', seen && 'is-seen')}>
                    {paras.map((words, p) => (
                      <p key={p} className="t-title">
                        {words.map((w, i) => (
                          <Fragment key={i}>
                            {i > 0 && ' '}
                            <span className="prose-kindle__word" style={{ '--k': w.k }}>
                              {w.text}
                            </span>
                          </Fragment>
                        ))}
                      </p>
                    ))}
                  </blockquote>
                  <figcaption ref={(el) => (nameRef.current[0] = el)} className="prose-kindle__name t-label">
                    {quote.name}
                  </figcaption>
                </figure>
                {invocation && <Invocation className="prose-kindle__invocation" text={invocation} written={lit} />}
              </div>
            )}
            {body?.length > 0 && (
              <div className="prose-kindle__body">
                {body.map((p, i) => (
                  <p key={i} className="t-body">
                    {p}
                  </p>
                ))}
              </div>
            )}
            {coda && (
              <div className="prose-kindle__close">
                <p className="prose-kindle__coda t-statement-s">{coda}</p>
                <Ornament className="prose-kindle__sign" name="rule-m" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
