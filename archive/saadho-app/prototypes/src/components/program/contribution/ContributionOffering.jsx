import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import './contribution-offering.css';

// The divider's beads: a short string of a mala, the middle one its larger guru bead, as the
// poster strings its rudrakshas either side of the trishul. Fixed: it is the ornament's own
// shape, not a count of anything
const BEADS = 5;
const GURU = Math.floor(BEADS / 2);

/**
 * Contribution as an offering: what taking part asks, centred. Each amount set large in the
 * serif, whom it is for in small capitals under it; several stand in a row that wraps evenly,
 * one under another on a phone. Under them, the poster's divider in our hand: a short string
 * of rudraksha beads between the brush's two strokes, told one by one as it comes into view,
 * from the guru bead outward, then the strokes drawn out from them. Then the lines, the call
 * and a quiet note under it. Same props as the kind's typedef (pages/program/programContent.js).
 */
export function ContributionOffering({ id, eyebrow, title, amounts, lines, cta, note }) {
  const ref = useRef(null);
  const told = useInView(ref, 1);
  return (
    <Section id={id} column={false} className="contribution-offering">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <dl className="contribution-offering__amounts">
        {amounts.map((a, i) => (
          <div key={i} className="contribution-offering__amount">
            <dt className="contribution-offering__label t-label">{a.label}</dt>
            <dd className="contribution-offering__value t-title">{a.value}</dd>
          </div>
        ))}
      </dl>
      <div ref={ref} className="contribution-offering__divider" aria-hidden="true">
        <Ornament className="contribution-offering__rule" name="rule-left" drawn={told} />
        <span className="contribution-offering__beads">
          {Array.from({ length: BEADS }, (_, i) => (
            // How far it lies from the guru bead says when it is told
            <span key={i} className="contribution-offering__told" style={{ '--d': Math.abs(i - GURU) }}>
              <Ornament className={cx('contribution-offering__bead', i === GURU && 'contribution-offering__bead--guru')} name="bead" drawn={told} />
            </span>
          ))}
        </span>
        <Ornament className="contribution-offering__rule" name="rule-right" drawn={told} />
      </div>
      {lines?.length > 0 && (
        <div className="contribution-offering__lines">
          {lines.map((line, i) => (
            <p key={i} className="t-body">
              {line}
            </p>
          ))}
        </div>
      )}
      {cta && <SectionCta className="contribution-offering__cta" cta={cta} />}
      {note && <p className="contribution-offering__note t-body-s">{note}</p>}
    </Section>
  );
}
