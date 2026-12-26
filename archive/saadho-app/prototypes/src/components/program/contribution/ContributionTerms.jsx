import { useRef } from 'react';
import { useArrival } from '../../../lib/hooks.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import './contribution-terms.css';

/**
 * Contribution as clear terms, set as a quiet printed programme sets what taking part asks:
 * centred on the paper, whom each amount is for in small capitals over its figure, set large
 * in the serif, as a ledger sets its step numbers; several stand in a row that wraps. Under
 * them one rudraksha, the guru bead, between the brush's two strokes, put down as it comes
 * into view and the strokes drawn out from it, once, on the way down (useArrival). Then the
 * lines, each its own fact, side by side as a programme's columns where the screen is wide
 * enough and one under another on a phone; then the call and a quiet note under it. Same props
 * as the kind's typedef (pages/program/programContent.js).
 */
export function ContributionTerms({ id, eyebrow, title, amounts, lines, cta, note }) {
  const ref = useRef(null);
  const drawn = useArrival(ref, 1);
  return (
    <Section id={id} column={false} className="contribution-terms">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <dl className="contribution-terms__amounts">
        {amounts.map((a, i) => (
          <div key={i} className="contribution-terms__amount">
            <dt className="contribution-terms__label t-label">{a.label}</dt>
            <dd className="contribution-terms__value t-display">{a.value}</dd>
          </div>
        ))}
      </dl>
      <div ref={ref} className="contribution-terms__divider" aria-hidden="true" data-arrived={drawn.still ? 'still' : undefined}>
        <Ornament className="contribution-terms__rule" name="rule-left" drawn={drawn.arrived} />
        <Ornament className="contribution-terms__bead" name="bead" drawn={drawn.arrived} />
        <Ornament className="contribution-terms__rule" name="rule-right" drawn={drawn.arrived} />
      </div>
      {lines?.length > 0 && (
        <ul className="contribution-terms__lines">
          {lines.map((line, i) => (
            <li key={i} className="contribution-terms__line t-body">
              {line}
            </li>
          ))}
        </ul>
      )}
      {cta && <SectionCta className="contribution-terms__cta" cta={cta} />}
      {note && <p className="contribution-terms__note t-body-s">{note}</p>}
    </Section>
  );
}
