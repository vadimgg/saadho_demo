import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-bar.css';

/**
 * Contribution as a bar: the terms read first, in type on the page, and under them what is
 * asked and the act together on one low strip of raised paper, as a quiet booking page keeps
 * the sum and its one button side by side at its foot, with the reassurance under it. On the
 * strip each amount is whom it is for in small capitals over its figure in the serif, several
 * in a row that wraps; the call at the strip's far end, set in it as one round in another, on
 * its own line under them when they need the room. The figure is set at a statement's voice,
 * not shouted: the strip is what finds the eye. No ornament. On a phone the call runs the
 * strip's width under the figures and the strip reaches a little into the page's margin. Same
 * props as the kind's typedef (pages/program/programContent.js).
 */
export function ContributionBar({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id} column={false} className="contribution-bar">
      <div className="contribution-bar__column">
        <SectionHead className="contribution-bar__head" id={id} eyebrow={eyebrow} title={title} />
        {lines?.length > 0 && (
          <div className="contribution-bar__lines">
            {lines.map((line, i) => (
              <p key={i} className="t-body">
                {line}
              </p>
            ))}
          </div>
        )}
        <div className="contribution-bar__bar">
          <dl className="contribution-bar__amounts">
            {amounts.map((a, i) => (
              <div key={i} className="contribution-bar__amount">
                <dt className="contribution-bar__label t-label">{a.label}</dt>
                <dd className="contribution-bar__value t-statement-l">{a.value}</dd>
              </div>
            ))}
          </dl>
          {cta && (
            <div className="contribution-bar__cta">
              <Button href={cta.href} iconAfter={<ArrowIcon />}>
                {cta.label}
              </Button>
            </div>
          )}
        </div>
        {note && <p className="contribution-bar__note t-body-s">{note}</p>}
      </div>
    </Section>
  );
}
