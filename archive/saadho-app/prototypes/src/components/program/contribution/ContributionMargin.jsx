import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { cx } from '../../../lib/cx.js';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-margin.css';

/**
 * Contribution in the margin: set as a quiet journal sets a page of particulars, the title hung
 * in the margin and the matter in one column beside it. At the column's head each amount is one
 * line, read as a rate is read out: the figure large in the serif and whom it is for in small
 * capitals on its baseline beside it, several one under another with their labels on one edge,
 * the first on the title's baseline, so the head of the page reads as one sentence. Under them
 * the lines, then the call; the quiet note hangs in the margin across from the call, so it is
 * read on the way to it. No ornament: the margin is the whole of it. On a phone the margin
 * closes: everything on one edge, the note under the call. Same props as the kind's typedef
 * (pages/program/programContent.js).
 */
export function ContributionMargin({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id} column={false} className="contribution-margin">
      <div className={cx('contribution-margin__page', eyebrow && 'contribution-margin__page--eyebrow')}>
        <SectionHead className="contribution-margin__head" id={id} eyebrow={eyebrow} title={title} />
        <dl className="contribution-margin__amounts">
          {amounts.map((a, i) => (
            <div key={i} className="contribution-margin__amount">
              <dt className="contribution-margin__label t-statement-s">{a.label}</dt>
              <dd className="contribution-margin__value t-display">{a.value}</dd>
            </div>
          ))}
        </dl>
        {lines?.length > 0 && (
          <div className="contribution-margin__lines">
            {lines.map((line, i) => (
              <p key={i} className="t-body">
                {line}
              </p>
            ))}
          </div>
        )}
        {cta && (
          <div className="contribution-margin__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
        {note && <p className="contribution-margin__note t-body-s">{note}</p>}
      </div>
    </Section>
  );
}
