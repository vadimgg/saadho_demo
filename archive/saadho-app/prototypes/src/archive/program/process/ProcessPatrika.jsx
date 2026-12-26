import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import './process-patrika.css';

/**
 * Process as invitations arriving, the way a patrika comes in India: each step a card of
 * paper laid on the night, its flap folded down to a point, and on the flap the step's
 * painted icon (or, until it has one, its number in the serif). As the reader comes to each
 * card, a dab of kumkum is put down on its flap's point, as one is put on an invitation
 * for luck; the last card, the outcome, is sealed there instead with a seal of vermilion lac,
 * and when it is reached the tripundra is pressed into it and the seal warms and glows. The
 * cards stand side by side where there is room (two, then three to a row, a short last row
 * centred, so a lone outcome stands apart under the others) and one under another on a
 * phone. The flap, the dab and the seal are decoration: the words are always there to be
 * read. Same props as ProcessPlain.
 */
export function ProcessPatrika({ id, eyebrow, title, intro, steps, cta, note }) {
  const cards = useRef([]);
  const { reached, from } = useWalk(cards);
  const last = steps.length - 1;
  return (
    <Section id={id} surface="night" column={false} className="process-patrika">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" className="process-patrika__head" />
      <div className="process-patrika__frame">
        <ol className="process-patrika__cards" style={{ '--from': from }}>
          {steps.map((s, i) => {
            const sealed = i === last;
            const read = i < reached;
            return (
              <li
                key={i}
                ref={(el) => (cards.current[i] = el)}
                className="process-patrika__card"
                style={{ '--i': i }}
              >
                <div className="process-patrika__flap" aria-hidden="true">
                  <span className="process-patrika__fold" />
                  {s.icon ? (
                    <img className="process-patrika__icon" src={s.icon} alt="" decoding="async" />
                  ) : (
                    <span className="process-patrika__numeral t-title">{i + 1}</span>
                  )}
                  {sealed ? (
                    <>
                      <span className="process-patrika__glow">
                        <Lamplight lit={read} />
                      </span>
                      <span className={cx('process-patrika__seal', read && 'is-pressed')}>
                        <span className="process-patrika__impression">
                          <Ornament className="process-patrika__tripundra" name="tripundra" drawn={read} />
                        </span>
                      </span>
                    </>
                  ) : (
                    <Ornament className="process-patrika__dab" name="dot" drawn={read} />
                  )}
                </div>
                <div className="process-patrika__words">
                  {s.label && <p className="process-patrika__label t-label">{s.label}</p>}
                  <h3 className="process-patrika__title t-heading">{s.title}</h3>
                  {s.text && <p className="process-patrika__text t-body-s">{s.text}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-patrika__note t-body-s">{note}</p>}
    </Section>
  );
}
