import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-settled.css';

/**
 * Contribution, settled: what taking part asks set in type alone, on one edge, as a quiet
 * book sets its terms on the page after its last chapter. The title over the whole; under it,
 * on a laptop, two columns: what is asked and the act (each amount set large under whom it is
 * for, the call under the figures and the quiet note under the call), and beside them the
 * lines, each its own short paragraph, read across from the figure. No ornament: the type is
 * the whole of it, so a page's paintings keep their weight. On a phone everything stacks on
 * one edge, the lines before the call so it is read before it is pressed. Same props as the
 * kind's typedef (pages/program/programContent.js).
 */
export function ContributionSettled({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id} column={false} className="contribution-settled">
      <div className="contribution-settled__page">
        <SectionHead className="contribution-settled__head" id={id} eyebrow={eyebrow} title={title} />
        <dl className="contribution-settled__amounts">
          {amounts.map((a, i) => (
            <div key={i} className="contribution-settled__amount">
              <dt className="contribution-settled__label t-label">{a.label}</dt>
              <dd className="contribution-settled__value t-display">{a.value}</dd>
            </div>
          ))}
        </dl>
        {lines?.length > 0 && (
          <div className="contribution-settled__lines">
            {lines.map((line, i) => (
              <p key={i} className="t-body">
                {line}
              </p>
            ))}
          </div>
        )}
        {cta && (
          <div className="contribution-settled__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
        {note && <p className="contribution-settled__note t-body-s">{note}</p>}
      </div>
    </Section>
  );
}
