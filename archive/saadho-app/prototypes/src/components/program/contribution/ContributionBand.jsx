import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-band.css';

/**
 * Contribution as a band: what taking part asks, laid across the page from edge to edge on a
 * ground of its own, the gold's soft wash, apart from the sand and the night a page may set
 * either side of it, so a run of light sections is broken without a picture. No ornament: the
 * ground and the figure are the whole of it. The title on one edge over one row, read across
 * as a stay's terms are: each amount set large in the serif over whom it is for, then the
 * lines, then the call with the quiet note under it. Where there is less room the call and its
 * note go under the lines; on a phone everything stacks on one edge. Same props as the kind's
 * typedef (pages/program/programContent.js).
 */
export function ContributionBand({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id} surface="sand" column={false} className="contribution-band">
      <div className="contribution-band__frame">
        <div className="contribution-band__row">
          <SectionHead className="contribution-band__head" id={id} eyebrow={eyebrow} title={title} />
          <dl className="contribution-band__amounts">
            {amounts.map((a, i) => (
              <div key={i} className="contribution-band__amount">
                <dt className="contribution-band__label t-label">{a.label}</dt>
                <dd className="contribution-band__value t-display">{a.value}</dd>
              </div>
            ))}
          </dl>
          {lines?.length > 0 && (
            <div className="contribution-band__lines">
              {lines.map((line, i) => (
                <p key={i} className="t-body">
                  {line}
                </p>
              ))}
            </div>
          )}
          {(cta || note) && (
            <div className="contribution-band__act">
              {cta && (
                <div className="contribution-band__cta">
                  <Button href={cta.href} iconAfter={<ArrowIcon />}>
                    {cta.label}
                  </Button>
                </div>
              )}
              {note && <p className="contribution-band__note t-body-s">{note}</p>}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
