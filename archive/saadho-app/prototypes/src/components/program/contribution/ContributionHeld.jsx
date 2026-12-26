import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import { splitLead } from './splitLead.js';
import { useHeldTurns } from './useHeldTurns.js';
import './contribution-held.css';

/**
 * Contribution held on the screen, one thing to know at a time, as a well-made product page
 * holds a scene in place while its lines change with the scrolling, and as a calm app gives
 * each thought a screen of its own: what is asked and the act stay in sight, and the reader is
 * told the rest slowly, in turn. The stage, centred: the title, each amount's figure in the
 * serif with whom it is for under it (several in a row that wraps), then the things to know,
 * the lines and then the note, each its first sentence in full ink and the rest under it
 * quieter, one at a time in the same place; under them a short stroke of the brush for each, the
 * one being read in the clay; and the call, always at the foot.
 *
 * As the section comes up, the stage is held under the header (above the phone's bottom bar)
 * for a step of scrolling a note, each fading in as the one before fades out, then it goes on
 * up with the page (useHeldTurns). Only when there are two or more to hold and the stage fits
 * the screen with the tallest of them on it: otherwise (a phone on its side, long words, one
 * line) it stands in the page with every note under the figures, the strokes not drawn. Every note is
 * always in the page for a screen reader; the strokes are only drawn. Same props as the kind's
 * typedef (pages/program/programContent.js).
 * Reduced motion: the notes do not rise as they come; they only fade, a change of light.
 */
export function ContributionHeld({ id, eyebrow, title, amounts, lines, cta, note }) {
  const stageRef = useRef(null);
  const contentRef = useRef(null);
  const notesRef = useRef(null);
  const rulerRef = useRef(null);
  const stepsRef = useRef([]);
  const notes = [...(lines ?? []), ...(note ? [note] : [])].map(splitLead);
  const { held, at } = useHeldTurns({ stageRef, contentRef, notesRef, rulerRef, stepsRef, count: notes.length });
  return (
    <Section id={id} column={false} className={cx('contribution-held', held && 'contribution-held--held')}>
      <div className="contribution-held__hold">
        {/* As tall as the room a held stage has */}
        <span ref={rulerRef} className="contribution-held__ruler" aria-hidden="true" />
        <div ref={stageRef} className="contribution-held__stage">
          <div ref={contentRef} className="contribution-held__content">
            <SectionHead className="contribution-held__head" id={id} eyebrow={eyebrow} title={title} align="center" />
            <dl className="contribution-held__amounts">
              {amounts.map((a, i) => (
                <div key={i} className="contribution-held__amount">
                  <dt className="contribution-held__label t-label">{a.label}</dt>
                  <dd className="contribution-held__value t-title">{a.value}</dd>
                </div>
              ))}
            </dl>
            {notes.length > 0 && (
              <ul ref={notesRef} className="contribution-held__notes">
                {notes.map(([lead, rest], i) => (
                  <li key={i} className={cx('contribution-held__note', (!held || i === at) && 'is-on')}>
                    <p className="contribution-held__lead t-lede">{lead}</p>
                    {rest && <p className="contribution-held__rest t-body-s">{rest}</p>}
                  </li>
                ))}
              </ul>
            )}
            {notes.length > 1 && (
              <div className="contribution-held__strokes" aria-hidden="true">
                {notes.map((_, i) => (
                  <Ornament key={i} className={cx('contribution-held__stroke', i === at && 'is-on')} name="rule-s" />
                ))}
              </div>
            )}
            {cta && <SectionCta className="contribution-held__cta" cta={cta} />}
          </div>
        </div>
        {/* The turns: a step of scrolling each, down the page under the stage, then the rest of
            the stage's room, so the hold ends as the last turn's step does */}
        {held && (
          <div className="contribution-held__turns" aria-hidden="true">
            {notes.map((_, i) => (
              <span key={i} ref={(el) => (stepsRef.current[i] = el)} className="contribution-held__step" />
            ))}
            <span className="contribution-held__rest-of-room" />
          </div>
        )}
      </div>
    </Section>
  );
}
