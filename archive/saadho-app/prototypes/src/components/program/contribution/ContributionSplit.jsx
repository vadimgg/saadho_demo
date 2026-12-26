import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { useFitCount } from './useFitCount.js';
import './contribution-split.css';

/**
 * Contribution as an editorial spread, the way a quiet hotel's booking page sums up a stay: on
 * a laptop the title and the amounts stand in one column, each figure set large under whom it
 * is for, and the lines, the call and its note stand in the other, beside them. Between the
 * two runs a mala: rudraksha beads strung down the whole height of the spread, as many as it
 * has room for (useFitCount), the larger guru bead at its head, told one by one from it as
 * the spread comes into view. On a phone the columns stack, everything on one edge, and the
 * mala is a short strand across between the figures and the words. Same props as
 * the kind's typedef (pages/program/programContent.js).
 */
export function ContributionSplit({ id, eyebrow, title, amounts, lines, cta, note }) {
  const strand = useRef(null);
  const beads = useFitCount(strand);
  const told = useInView(strand, 1);
  return (
    <Section id={id} column={false} className="contribution-split">
      <div className="contribution-split__spread">
        <div className="contribution-split__figures">
          <SectionHead className="contribution-split__head" id={id} eyebrow={eyebrow} title={title} />
          <dl className="contribution-split__amounts">
            {amounts.map((a, i) => (
              <div key={i} className="contribution-split__amount">
                <dt className="contribution-split__label t-label">{a.label}</dt>
                <dd className="contribution-split__value t-display">{a.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div ref={strand} className="contribution-split__mala" aria-hidden="true">
          {Array.from({ length: beads }, (_, i) => (
            // Told in turn from the guru bead, which heads the strand
            <span key={i} className="contribution-split__told" style={{ '--i': i }}>
              <Ornament className={cx('contribution-split__bead', i === 0 && 'contribution-split__bead--guru')} name="bead" drawn={told} />
            </span>
          ))}
        </div>
        <div className="contribution-split__words">
          {lines?.length > 0 && (
            <div className="contribution-split__lines">
              {lines.map((line, i) => (
                <p key={i} className="t-body">
                  {line}
                </p>
              ))}
            </div>
          )}
          {cta && (
            <div className="contribution-split__cta">
              <Button href={cta.href} iconAfter={<ArrowIcon />}>
                {cta.label}
              </Button>
            </div>
          )}
          {note && <p className="contribution-split__note t-body-s">{note}</p>}
        </div>
      </div>
    </Section>
  );
}
