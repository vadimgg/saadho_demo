import { useRef } from 'react';
import { useArrival } from '../../../lib/hooks.js';
import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-card.css';

/**
 * Contribution as a card: what taking part asks, on one sheet of raised paper, as a quiet
 * house sets out a stay's terms on a single card. The card is led by its figure: across its
 * head, on a ground of its own (the change of ground is the only mark), each amount set large
 * in the serif with whom it is for in small capitals under it; several stand one under
 * another. On the sheet under them, each of the lines is a row of its own, a dot of the
 * brush put down at its start as the rows come into view (useArrival; once, on the way
 * down), then the call. The quiet note follows under the card, on the page. The title over
 * the card and everything on one edge, so the column reads straight down. On a phone the
 * card reaches a little into the page's margin, so the call keeps its line. Same props as
 * the kind's typedef (pages/program/programContent.js).
 */
export function ContributionCard({ id, eyebrow, title, amounts, lines, cta, note }) {
  const ref = useRef(null);
  const marks = useArrival(ref, 0.5);
  return (
    <Section id={id} column={false} className="contribution-card">
      <div className="contribution-card__column">
        <SectionHead className="contribution-card__head" id={id} eyebrow={eyebrow} title={title} />
        <div className="contribution-card__card">
          <dl className="contribution-card__amounts">
            {amounts.map((a, i) => (
              <div key={i} className="contribution-card__amount">
                <dt className="contribution-card__label t-label">{a.label}</dt>
                <dd className="contribution-card__value t-display">{a.value}</dd>
              </div>
            ))}
          </dl>
          {(lines?.length > 0 || cta) && (
            <div className="contribution-card__sheet">
              {lines?.length > 0 && (
                <ul ref={ref} className="contribution-card__lines" data-arrived={marks.still ? 'still' : undefined}>
                  {lines.map((line, i) => (
                    <li key={i} className="contribution-card__line t-body" style={{ '--i': i }}>
                      <Ornament className="contribution-card__marker" name="dot" drawn={marks.arrived} />
                      {line}
                    </li>
                  ))}
                </ul>
              )}
              {cta && (
                <div className="contribution-card__cta">
                  <Button href={cta.href} iconAfter={<ArrowIcon />}>
                    {cta.label}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
        {note && <p className="contribution-card__note t-body-s">{note}</p>}
      </div>
    </Section>
  );
}
