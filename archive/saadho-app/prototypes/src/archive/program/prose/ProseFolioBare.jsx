import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import './prose-folio.css';
import './prose-folio-bare.css';

/**
 * Prose as an editorial folio, with no photograph: ProseFolio for a passage that comes straight
 * after a photo (the page's hero), so the page doesn't open on two pictures one under the other.
 * Where the folio's photo is torn across its foot and the seal pressed onto the tear, here a
 * long stroke of the brush runs across the top of the column and the seal is pressed onto its
 * end: the brush is drawn, then the seal comes down on it and its emblem is painted. Under it
 * the folio as it is (prose-folio.css): the head left-aligned, its opening line the lede
 * (the sans); Gurudev's words a pull quote under an oversized opening mark in clay, signed after a
 * stroke of the brush; the paragraphs on a drop cap; the felt closing line; the sacred line as
 * the colophon between two strokes. On a laptop it is a spread with the head as the left page,
 * held still under the header beneath its stroke and seal, the words going by on the right page
 * with the quote's mark hanging in the gutter.
 * Same props as ProsePlain; a photo, if the content has one, is left out.
 */
export function ProseFolioBare({ id, eyebrow, title, lede, quote, body, coda, emblem, invocation }) {
  const sealRef = useRef(null);
  const quoteRef = useRef(null);
  const closeRef = useRef(null);
  const sealed = useInView(sealRef, 0.6);
  const quoted = useInView(quoteRef, 0.5);
  const closed = useInView(closeRef, 0.8);
  return (
    <Section id={id} column={false} className="prose-folio prose-folio-bare">
      <div className="prose-folio__leaf prose-folio-bare__leaf">
        <div className="prose-folio-bare__opening">
          {emblem && (
            <div ref={sealRef} className="prose-folio-bare__press" aria-hidden="true">
              <Ornament className="prose-folio-bare__stroke" name="rule-l" stretch drawn={sealed} />
              <span className={cx('prose-folio__seal', 'prose-folio-bare__seal', sealed && 'is-shown')}>
                <Emblem className="prose-folio__emblem" name={emblem} drawn={sealed} />
              </span>
            </div>
          )}
          <SectionHead
            className="prose-folio-bare__head"
            id={id}
            eyebrow={eyebrow}
            title={title}
            intro={lede}
          />
        </div>
        <div className="prose-folio__words prose-folio-bare__words">
          {quote && (
            <figure ref={quoteRef} className="prose-folio__quote">
              <span className="prose-folio__mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                {quote.text.split('\n').map((p, i) => (
                  <p key={i} className="t-statement-l">
                    {p}
                  </p>
                ))}
              </blockquote>
              <figcaption className="prose-folio__name">
                <Ornament className="prose-folio__sign" name="rule-s" drawn={quoted} />
                <span className="t-label">{quote.name}</span>
              </figcaption>
            </figure>
          )}
          {body?.length > 0 && (
            <div className="prose-folio__body">
              {body.map((p, i) => (
                <p key={i} className="t-body">
                  {p}
                </p>
              ))}
            </div>
          )}
          {coda && <p className="prose-folio__coda t-statement-m">{coda}</p>}
          {invocation && (
            <div ref={closeRef} className="prose-folio__colophon">
              <Ornament name="rule-left" drawn={closed} />
              <Invocation className="prose-folio__invocation" text={invocation} written={closed} />
              <Ornament name="rule-right" drawn={closed} />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
