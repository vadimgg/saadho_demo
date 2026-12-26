import { cx } from '../../../lib/cx.js';
import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Section } from '../Section.jsx';
import { headingId } from '../SectionHead.jsx';
import { splitLead } from './splitLead.js';
import './contribution-headline.css';

/**
 * Contribution with the act as its headline, as a page that exists to be acted on sets its one
 * link large where a heading would be (a studio's "start a project", a book's "buy the book"):
 * the section's name small over it, in capitals, and the call itself set in the hero's voice,
 * in the clay, its arrow at the end of its last line and the text button's stroke of the brush
 * under it, which hover inks along and a press bends. Under it, as a headline's deck: what is
 * asked, each amount's figure in the serif with whom it is for beside it, read as the act's own
 * byline; and beside them on a laptop (under them on a phone) the things to know, the lines and
 * then the note, all in one voice, so the note is one of them and not small print: each led by
 * its first sentence in full ink, the rest under it quieter. No ornament: the stroke under the
 * call is the whole of it. With no call, the amounts take the headline's place, each label over
 * its figure set large. Same props as the kind's typedef (pages/program/programContent.js).
 * Reduced motion: as the text button's, the stroke's ink fades in rather than being drawn.
 */
export function ContributionHeadline({ id, eyebrow, title, amounts, lines, cta, note }) {
  const notes = [...(lines ?? []), ...(note ? [note] : [])].map(splitLead);
  return (
    <Section id={id} column={false} className="contribution-headline">
      <div className={cx('contribution-headline__page', !cta && 'contribution-headline__page--no-act')}>
        <header className="contribution-headline__head">
          {eyebrow && <p className="contribution-headline__eyebrow t-label">{eyebrow}</p>}
          <h2 className="contribution-headline__title t-label" id={headingId(id)}>
            {title}
          </h2>
        </header>
        {cta && (
          // The house's text button (its brush line, its arrow, its press), set in the hero's voice;
          // the arrow in the words' flow, joined to the last of them, so it ends their last line
          <Button variant="text" href={cta.href} className="contribution-headline__act">
            <span className="contribution-headline__words t-display">
              {cta.label}
              {'\u2060'}
              <ArrowIcon />
            </span>
          </Button>
        )}
        <div className="contribution-headline__deck">
          <dl className={cx('contribution-headline__amounts', !cta && 'contribution-headline__amounts--lead')}>
            {amounts.map((a, i) => (
              <div key={i} className="contribution-headline__amount">
                <dt className="contribution-headline__label t-label">{a.label}</dt>
                <dd className={cx('contribution-headline__value', cta ? 't-statement-l' : 't-display')}>{a.value}</dd>
              </div>
            ))}
          </dl>
          {notes.length > 0 && (
            <ul className="contribution-headline__notes">
              {notes.map(([lead, rest], i) => (
                <li key={i} className="contribution-headline__note">
                  <p className="contribution-headline__lead t-body">{lead}</p>
                  {rest && <p className="contribution-headline__rest t-body-s">{rest}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Section>
  );
}
