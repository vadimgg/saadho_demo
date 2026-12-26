import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import './contribution-aside.css';

/**
 * Contribution with its figure aside: the terms read in type on the page, and beside them a
 * small card of the night holding only what is asked and the act, as a booking page keeps its
 * sum in a panel by the terms. On a laptop the title and the lines on one edge, and beside
 * them the card: each amount set large in the serif, in the cream of words on the night, whom
 * it is for in small capitals under it, several one under another, and the call; the quiet
 * note under the card, on the page. No ornament: the change of ground is the mark. On a phone
 * everything is centred and the card follows the lines, so the terms are read before the call
 * is pressed: the card reaches half a gutter past the words, its figure trimmed to its letters
 * so the air above it matches the air under the call, which goes across it. Same props as the
 * kind's typedef (pages/program/programContent.js).
 */
export function ContributionAside({ id, eyebrow, title, amounts, lines, cta, note }) {
  return (
    <Section id={id} column={false} className="contribution-aside">
      <div className="contribution-aside__frame">
        <div className="contribution-aside__spread">
          <div className="contribution-aside__words">
            <SectionHead className="contribution-aside__head" id={id} eyebrow={eyebrow} title={title} />
            {lines?.length > 0 && (
              <div className="contribution-aside__lines">
                {lines.map((line, i) => (
                  <p key={i} className="t-body">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className="contribution-aside__side">
            <div className="contribution-aside__card">
              <dl className="contribution-aside__amounts">
                {amounts.map((a, i) => (
                  <div key={i} className="contribution-aside__amount">
                    <dt className="contribution-aside__label t-label">{a.label}</dt>
                    <dd className="contribution-aside__value t-display">{a.value}</dd>
                  </div>
                ))}
              </dl>
              {cta && (
                <div className="contribution-aside__cta">
                  <Button href={cta.href} iconAfter={<ArrowIcon />}>
                    {cta.label}
                  </Button>
                </div>
              )}
            </div>
            {note && <p className="contribution-aside__note t-body-s">{note}</p>}
          </div>
        </div>
      </div>
    </Section>
  );
}
