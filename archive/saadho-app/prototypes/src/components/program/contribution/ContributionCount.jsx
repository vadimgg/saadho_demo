import { useRef } from 'react';
import { useArrival } from '../../../lib/hooks.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import { useFitCount } from './useFitCount.js';
import './contribution-count.css';

/**
 * Contribution as the mala counts: the amounts centred on the paper, each figure in the serif
 * with whom it is for in small capitals under it, strung on a short mala in its guru bead's
 * place, a strand of rudraksha either side of the figures, as many beads as each side has room
 * for up to a strand's length (useFitCount). As it comes into view the beads are told one by
 * one from both ends in to the figure, as a round of japa is counted to the guru bead, once,
 * on the way down (useArrival). The call comes straight after, while the figure is in view;
 * the lines follow it as short centred notes, then the quiet note. Same props as the kind's
 * typedef (pages/program/programContent.js).
 */
export function ContributionCount({ id, eyebrow, title, amounts, lines, cta, note }) {
  const strand = useRef(null);
  const beads = useFitCount(strand);
  const told = useArrival(strand, 1);
  // One side of the mala, from the figure outward; the bead at the far end is told first
  const side = (ref) => (
    <span ref={ref} className="contribution-count__strand" aria-hidden="true" data-arrived={told.still ? 'still' : undefined}>
      {Array.from({ length: beads }, (_, i) => (
        <span key={i} className="contribution-count__told" style={{ '--d': beads - 1 - i }}>
          <Ornament className="contribution-count__bead" name="bead" drawn={told.arrived} />
        </span>
      ))}
    </span>
  );
  return (
    <Section id={id} column={false} className="contribution-count">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div className="contribution-count__mala">
        {side(strand)}
        <dl className="contribution-count__amounts">
          {amounts.map((a, i) => (
            <div key={i} className="contribution-count__amount">
              <dt className="contribution-count__label t-label">{a.label}</dt>
              <dd className="contribution-count__value t-title">{a.value}</dd>
            </div>
          ))}
        </dl>
        {side()}
      </div>
      {cta && <SectionCta className="contribution-count__cta" cta={cta} />}
      {lines?.length > 0 && (
        <div className="contribution-count__lines">
          {lines.map((line, i) => (
            <p key={i} className="t-body">
              {line}
            </p>
          ))}
        </div>
      )}
      {note && <p className="contribution-count__note t-body-s">{note}</p>}
    </Section>
  );
}
