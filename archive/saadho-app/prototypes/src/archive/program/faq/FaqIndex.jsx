import { useId, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { useMediaQuery } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { RichText } from '../../../components/RichText.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead, headingId } from '../../../components/program/SectionHead.jsx';
import './faq-index.css';

/* Wide enough for the index of questions and the sheet with the chosen answer to stand side by
   side; narrower, the sheet opens under its question. */
const FAQ_INDEX_SPREAD = '(min-width: 960px)';

// The questions numbered in Devanagari digits (१ २ ३), as a scripture numbers its verses
const devanagari = new Intl.NumberFormat('hi-IN-u-nu-deva');

/**
 * The questions as a numbered index, and one answer at a time on a sheet of paper laid on
 * the sand, so the section is no longer than its list of questions. The sheet carries the
 * question's number and the question itself over the answer, so it is never in doubt which
 * question it answers. The first starts open.
 *
 * On a laptop (FAQ_INDEX_SPREAD) the index and the sheet stand side by side, the sheet held
 * in view while the index is read, and choosing a question turns the sheet to its answer: a
 * vertical tablist, its current question in a wash of clay; the arrow keys, Home and End move
 * through the questions, and Tab goes on to the sheet. On a phone each question opens its own
 * sheet under it, unfolding at the sheet's pace, and closes it again; several may be open
 * together, so opening one never folds another and moves the question just tapped from
 * under the finger (as FaqAccordion). Same props as FaqPlain.
 */
export function FaqIndex({ id, eyebrow, title, items }) {
  const spread = useMediaQuery(FAQ_INDEX_SPREAD);
  const base = useId();
  const tabs = useRef([]);
  // Side by side, the question whose answer is on the sheet; on a phone, the questions open,
  // several at a time (the last opened is the one the sheet shows if the window widens)
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(() => new Set([0]));
  const toggle = (i) => {
    setOpen((was) => {
      const next = new Set(was);
      if (!next.delete(i)) next.add(i);
      return next;
    });
    setAt(i);
  };

  const number = (i) => (
    <span className="faq-index__num t-statement-s" aria-hidden="true">
      {devanagari.format(i + 1)}
    </span>
  );

  const onKeyDown = (e) => {
    const last = items.length - 1;
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = to > last ? 0 : to < 0 ? last : to;
    setAt(i);
    tabs.current[i]?.focus();
  };

  const tabId = (i) => `${base}-tab-${i}`;
  const panelId = `${base}-sheet`;

  return (
    <Section id={id} surface="sand" column={false} className="faq-index">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      {spread ? (
        <div className="faq-index__spread">
          <div
            className="faq-index__list"
            role="tablist"
            aria-orientation="vertical"
            aria-labelledby={headingId(id)}
            onKeyDown={onKeyDown}
          >
            {items.map((item, i) => (
              <button
                key={i}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={tabId(i)}
                className={cx('faq-index__q', i === at && 'is-open')}
                aria-selected={i === at}
                aria-controls={panelId}
                tabIndex={i === at ? 0 : -1}
                onClick={() => setAt(i)}
              >
                {number(i)}
                <span className="faq-index__words t-statement-xs">{item.q}</span>
              </button>
            ))}
          </div>
          <div className="faq-index__sheet" role="tabpanel" id={panelId} aria-labelledby={tabId(at)} tabIndex={0}>
            {/* Keyed by the question, so the sheet's words are drawn anew and fade in */}
            <div key={at} className="arrive">
              <p className="faq-index__verse t-statement-s" aria-hidden="true">
                ॥ {devanagari.format(at + 1)} ॥
              </p>
              <p className="faq-index__question t-statement-m">{items[at].q}</p>
              <Ornament className="faq-index__rule" name="rule-s" />
              <p className="faq-index__answer t-body">
                <RichText value={items[at].a} />
              </p>
            </div>
          </div>
        </div>
      ) : (
        <ul className="faq-index__stack">
          {items.map((item, i) => {
            const isOpen = open.has(i);
            const answerId = `${base}-answer-${i}`;
            return (
              <li key={i} className={cx('faq-index__item', isOpen && 'is-open')}>
                <h3 className="faq-index__heading">
                  <button
                    type="button"
                    className={cx('faq-index__q', isOpen && 'is-open')}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => toggle(i)}
                  >
                    {number(i)}
                    <span className="faq-index__words t-statement-xs">{item.q}</span>
                  </button>
                </h3>
                <div id={answerId} className="faq-index__fold" inert={!isOpen}>
                  <div className="faq-index__opening">
                    <div className="faq-index__sheet">
                      <p className="faq-index__answer t-body">
                        <RichText value={item.a} />
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
