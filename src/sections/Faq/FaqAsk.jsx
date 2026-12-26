import { useId, useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { RichText } from '#components/RichText.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { useAsk } from './useAsk.js';
import './faq-ask.css';

/**
 * The questions asked one at a time: a sheet of paper on the sand holds the question asked and
 * its answer, and under it every question waits as a chip, its words on a pill. Asking one
 * turns the card's page: the old words lift away, the new question rises into place and its
 * answer a breath after it. The chip asked is held in clay, and the questions already asked
 * step back into the sand: the reader sees what they have covered, and can still ask any again. The first starts asked, so the
 * card is never empty. On a phone the card holds its place under the header while the chips
 * scroll beneath it; on a laptop the chips stand in a column beside it. The card is as tall as
 * the answer asked, gliding to the next one's height as the page turns. A quiet control
 * under the head lays every question and answer out on one sheet instead, for reading straight
 * through, and takes them back. On a laptop the questions stand in a column on the right from the
 * top of the section, level with the label and the title, with the card under them on the left. (Suggested questions beside a program's helper, and a game's
 * dialogue choices and collected entries, reinterpreted; the app's cards.) Same props as the kind's typedef (pages/program/programContent.js), with the control's words (showAll, hideAll).
 * surface: its ground, a design choice rather than content: 'sand' (the default, the card a
 *   sheet of paper on it) or 'night' (the card a sheet of the night's lighter dark, lifted by a
 *   hairline of its light; the section is `data-nav="dark"`, so the header turns smoky over it).
 */
export function FaqAsk({ id, eyebrow, title, items, showAll, hideAll, surface = 'sand' }) {
  const baseId = useId();
  const card = useRef(null);
  const chips = useRef(null);
  const { at, was, read, all, hold, ask, toggleAll } = useAsk(items.length, card, chips);
  const several = items.length > 1;
  const cardId = `${baseId}-card`;
  const questionId = (i) => `${baseId}-q${i}`;

  return (
    <Section id={id} surface={surface} column={false} className={cx('faq-ask', surface === 'night' && 'faq-ask--night')}>
      <div className="faq-ask__layout">
      <SectionHead className="faq-ask__head" id={id} eyebrow={eyebrow} title={title} />
      {several && showAll && hideAll && (
        <div className="faq-ask__all">
          {/* Its words change where they stand, from the head's edge, rather than swap
              faces centred in the longer one's room */}
          <Button variant="text" size="sm" className="faq-ask__toggle" onClick={toggleAll}>
            <span key={all ? 'hide' : 'show'} className="arrive">
              {all ? hideAll : showAll}
            </span>
          </Button>
        </div>
      )}
      {all ? (
        <ul className="faq-ask__list faq-ask__sheet arrive">
          {items.map((item, i) => (
            <li key={i} className="faq-ask__entry">
              <h3 className="faq-ask__entry-q t-heading">{item.q}</h3>
              <p className="faq-ask__entry-a t-body">
                <RichText value={item.a} />
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="faq-ask__stage" data-hold={hold || undefined}>
          {/* Every page lies in the card, one over another, so the old and new can cross; the
              card is as tall as the one asked (useAsk), which alone shows, and is read out
              when it changes */}
          <div
            ref={card}
            id={cardId}
            className="faq-ask__card faq-ask__sheet arrive"
            role="region"
            aria-labelledby={questionId(at)}
            aria-live="polite"
          >
            {items.map((item, i) => (
              <div
                key={i}
                className="faq-ask__page"
                data-state={i === at ? 'asked' : i === was ? 'leaving' : undefined}
                inert={i !== at}
              >
                <h3 id={questionId(i)} className="faq-ask__q t-heading">
                  {item.q}
                </h3>
                <p className="faq-ask__a t-body">
                  <RichText value={item.a} />
                </p>
              </div>
            ))}
          </div>
          {several && (
            <ul ref={chips} className="faq-ask__chips arrive">
              {items.map((item, i) => (
                <li key={i} className="faq-ask__chip-item">
                  <button
                    type="button"
                    className={cx('faq-ask__chip', 't-body-s', read.has(i) && 'is-read')}
                    aria-current={i === at ? 'true' : undefined}
                    aria-controls={cardId}
                    onClick={() => ask(i)}
                  >
                    {item.q}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      </div>
    </Section>
  );
}

export default island(FaqAsk);
