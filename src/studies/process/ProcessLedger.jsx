import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { useWalk } from '#sections/Steps/useWalk.js';
import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import './process-ledger.css';

/** A step's number as a fine book sets its chapters', two figures to a place: 01, 02 */
const numeralOf = (i) => String(i + 1).padStart(2, '0');

/**
 * Process as a ledger, as a fine book's contents or a reservation page at Aman or Aesop sets
 * its steps: calm rows on the sand between strokes of the brush laid across the page, each
 * step's number large in the serif in a column of its own (or its painted icon, once it has
 * one), then its label and title, then its words; the numbers read straight down the page.
 * As the reader comes to each row the brush rules the line over it, left to right, and its
 * number inks in from a faint impression, so the ledger is ruled and numbered as it is read.
 * The last row, the outcome, is set in the accent, between rules of its colour. Three
 * columns on a laptop, the words under the title on a tablet, and on a phone each row stacks
 * its number over its words. Same props as the kind's content (src/sections/Process/process.js, `read`). `Figure` is what
 * sets a step's figure (prices.js).
 */
export function ProcessLedger({ id, eyebrow, title, titleEm, intro, steps, cta, note, Figure = ProcessFigure }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="sand" column={false} className="process-ledger">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" className="process-ledger__head" />
      <div className="process-ledger__frame" style={{ '--from': from, '--n': steps.length }}>
        <ol className="process-ledger__rows">
          {steps.map((s, i) => {
            const read = i < reached;
            return (
              <li
                key={i}
                ref={(el) => (rows.current[i] = el)}
                className={cx('process-ledger__row', i === last && 'process-ledger__row--outcome', read && 'is-read')}
                style={{ '--i': i }}
              >
                <Ornament className="process-ledger__rule" name="rule-l" stretch drawn={read} />
                <div className="process-ledger__figure" aria-hidden="true">
                  {s.icon ? (
                    <img className="process-ledger__icon" src={s.icon} alt="" decoding="async" />
                  ) : (
                    <span className="process-ledger__numeral t-display">{numeralOf(i)}</span>
                  )}
                </div>
                <div className="process-ledger__name">
                  {s.label && <p className="process-ledger__label t-label">{s.label}</p>}
                  <h3 className="process-ledger__title t-heading">{s.title}</h3>
                </div>
                {(s.text || s.figure) && (
                  <div className="process-ledger__text">
                    {s.text && <p className="t-body">{s.text}</p>}
                    {s.figure && <Figure figure={s.figure} />}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {/* The ledger's foot, ruled once the outcome over it is reached */}
        <Ornament className="process-ledger__rule process-ledger__rule--foot" name="rule-l" stretch drawn={reached > last} />
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-ledger__note t-body-s">{note}</p>}
    </Section>
  );
}
