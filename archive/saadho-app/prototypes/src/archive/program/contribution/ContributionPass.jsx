import { useRef } from 'react';
import { Button } from '../../../components/Button.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { useFitCount } from '../../../components/program/contribution/useFitCount.js';
import './contribution-pass.css';

/**
 * Contribution as a pass to the night, kept as a festival or a temple pass is: a card of paper
 * laid on the page, and its stub, of the page's night, along a tear, notched at either end and
 * punched with a row of holes in the brush's hand, as many as the tear has room for
 * (useFitCount). The card names the pass (the title) and holds the lines, with the note at its
 * foot as a pass carries its terms in small print. The stub holds what is given: each amount
 * set large in the poster's gold with whom it is for over it, and the call across it. The
 * stub under the card on a phone, beside it on a laptop (a container query). Same props as
 * ContributionPlain.
 */
export function ContributionPass({ id, eyebrow, title, amounts, lines, cta, note }) {
  const tear = useRef(null);
  const holes = useFitCount(tear);
  return (
    <Section id={id} column={false} className="contribution-pass">
      <div className="contribution-pass__frame">
        <div className="contribution-pass__pass">
          <div className="contribution-pass__card">
            <SectionHead className="contribution-pass__head" id={id} eyebrow={eyebrow} title={title} />
            {lines?.length > 0 && (
              <div className="contribution-pass__lines">
                {lines.map((line, i) => (
                  <p key={i} className="t-body">
                    {line}
                  </p>
                ))}
              </div>
            )}
            {note && <p className="contribution-pass__note t-body-s">{note}</p>}
          </div>
          <div className="contribution-pass__stub">
            <span ref={tear} className="contribution-pass__tear" aria-hidden="true">
              {Array.from({ length: holes }, (_, i) => (
                <Ornament key={i} className="contribution-pass__hole" name="dot" />
              ))}
            </span>
            <dl className="contribution-pass__amounts">
              {amounts.map((a, i) => (
                <div key={i} className="contribution-pass__amount">
                  <dt className="contribution-pass__label t-label">{a.label}</dt>
                  <dd className="contribution-pass__value t-title">{a.value}</dd>
                </div>
              ))}
            </dl>
            {cta && (
              <div className="contribution-pass__cta">
                <Button variant="cream" href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
