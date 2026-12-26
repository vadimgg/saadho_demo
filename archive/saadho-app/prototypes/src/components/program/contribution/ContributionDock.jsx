import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Button } from '../../Button.jsx';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { splitLead } from './splitLead.js';
import { useDockRiding } from './useDockRiding.js';
import './contribution-dock.css';

/**
 * Contribution with its act docked, as a place to stay keeps its price and its one button in
 * a bar at the foot of the screen while the guest reads on, and as a well-made product page
 * keeps its buy bar: the section reads as the things to know, the lines and then the note, each
 * a row, a flame in a small round of gold beside it, its first sentence in full ink
 * and the rest under it quieter. What is asked and the act are one pane after them: each
 * amount's figure in the serif with whom it is for, and the call. From the moment the section
 * comes up, the pane rides at the foot of the screen on the header's milky glass (above the
 * phone's bottom bar), so the price and the call are in sight the whole time the terms are read;
 * when the reader reaches its place, it settles there and becomes part of the page, a card on
 * the paper (useDockRiding). Going back up, it lifts off again. One column on every screen; on
 * a narrow one the pane is kept low, each figure with whom it is for beside it and the call
 * running its width under them. Without a call, the pane holds
 * the amounts alone. Same props as the kind's typedef (pages/program/programContent.js).
 * Reduced motion: nothing here travels of itself (the pane is held while the page moves under
 * it); its settling is a change of light.
 *
 * tone: 'paper' (the default: the pane on milky glass, settling into a card of paper) or
 * 'night' (`dock-night`: the pane in the page's own night, violet on Nightfall, riding on a
 * glass of that night and settling into a card of it, the figures in its cream and whom they
 * are for in the clay; the rows as they are, their flames in light rounds, so only the pane
 * is dark).
 */
export function ContributionDock({ id, eyebrow, title, amounts, lines, cta, note, tone = 'paper' }) {
  const paneRef = useRef(null);
  const markRef = useRef(null);
  const riding = useDockRiding(paneRef, markRef);
  const notes = [...(lines ?? []), ...(note ? [note] : [])].map(splitLead);
  return (
    <Section id={id} column={false} className={cx('contribution-dock', tone === 'night' && 'contribution-dock--night')}>
      <div className="contribution-dock__page">
        <SectionHead className="contribution-dock__head" id={id} eyebrow={eyebrow} title={title} />
        {notes.length > 0 && (
          <ul className="contribution-dock__notes">
            {notes.map(([lead, rest], i) => (
              <li key={i} className="contribution-dock__note">
                <span className="contribution-dock__mark" aria-hidden="true">
                  <Ornament className="contribution-dock__flame" name="flame" />
                </span>
                <p className="contribution-dock__lead t-body">{lead}</p>
                {rest && <p className="contribution-dock__rest t-body-s">{rest}</p>}
              </li>
            ))}
          </ul>
        )}
        <div ref={paneRef} className="contribution-dock__pane" data-riding={riding || undefined}>
          <dl className="contribution-dock__amounts">
            {amounts.map((a, i) => (
              <div key={i} className="contribution-dock__amount">
                <dt className="contribution-dock__label t-label">{a.label}</dt>
                <dd className="contribution-dock__value t-statement-m">{a.value}</dd>
              </div>
            ))}
          </dl>
          {cta && (
            <Button className="contribution-dock__cta" href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          )}
        </div>
        {/* Where the pane settles: it rides while this is still below */}
        <span ref={markRef} className="contribution-dock__place" aria-hidden="true" />
      </div>
    </Section>
  );
}
