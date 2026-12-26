import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { BloomPhoto } from '../../../components/BloomPhoto.jsx';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { FOLIO_TEAR } from './proseFolioTear.js';
import './prose-folio.css';

/**
 * Prose as an editorial folio: the passage opens like a magazine's feature, on a photograph
 * printed on paper and torn across its foot by hand, the white core of the sheet showing along
 * the tear (proseFolioTear.js). It comes in in black and white, slightly close, and settles as
 * its colour blooms (BloomPhoto). The passage's emblem is a seal of clay pressed onto the tear,
 * painted on as it arrives. The head breaks the page's centred rhythm: left-aligned, under the
 * photo, its opening line the lede. Gurudev's words are a pull quote under an oversized
 * opening mark in clay, signed with his name after a stroke of the brush; the paragraphs open on
 * a drop cap three lines deep; the closing line is felt, and the sacred line is the folio's
 * colophon, written on between two strokes of the brush. On a laptop it is a spread: the photo
 * is the left page, bled off the screen's edge and held still under the header, torn down its
 * inner edge, while the words go by on the right page, the quote's mark hanging in the gutter
 * and the seal riding the tear beside the head. Without a photo the folio starts with its head
 * on the paper, the seal beside it; on a laptop the head is then the left page, held still.
 * (The Sadhguru app's torn-paper photographs; Isha's chapter titles, a small label over a large
 * serif; fashion editorial's asymmetric spreads, pull quotes and drop caps.)
 * Same props as ProsePlain.
 */
export function ProseFolio({ id, eyebrow, title, lede, quote, body, coda, emblem, invocation, photo }) {
  const sealRef = useRef(null);
  const quoteRef = useRef(null);
  const closeRef = useRef(null);
  const sealed = useInView(sealRef, 0.6);
  const quoted = useInView(quoteRef, 0.5);
  const closed = useInView(closeRef, 0.8);
  return (
    <Section id={id} column={false} className={cx('prose-folio', photo ? 'prose-folio--photo' : 'prose-folio--bare')}>
      <div className="prose-folio__spread">
        {photo && (
          // The framing for this layout is picked in the CSS (--folio-frame), and handed to the
          // photo as its position
          <div
            className="prose-folio__plate"
            style={{ ...FOLIO_TEAR, '--folio-pos': photo.position, '--folio-pos-narrow': photo.positionNarrow }}
          >
            <span className="prose-folio__deckle" aria-hidden="true" />
            <BloomPhoto className="prose-folio__photo" photo={{ ...photo, position: 'var(--folio-frame)' }} inView />
          </div>
        )}
        <div className="prose-folio__leaf">
          <div className="prose-folio__opening">
            <SectionHead
              className="prose-folio__head"
              id={id}
              eyebrow={eyebrow}
              title={title}
              intro={lede}
            />
            {emblem && (
              <span ref={sealRef} className={cx('prose-folio__seal', sealed && 'is-shown')} aria-hidden="true">
                <Emblem className="prose-folio__emblem" name={emblem} drawn={sealed} />
              </span>
            )}
          </div>
          <div className="prose-folio__words">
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
      </div>
    </Section>
  );
}
