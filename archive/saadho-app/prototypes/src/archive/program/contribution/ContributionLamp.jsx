import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { GoldDust } from '../../../components/program/GoldDust.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './contribution-lamp.css';

// A few specks only: the dust is the lamp's breath, not a shimmer over the words
const DUST = 9;

/**
 * Contribution as an offering set before a lamp, as a diya is set in the niche of a temple
 * wall at night. On the paper, the amounts stand in an alcove of the night cut into the page,
 * round-headed, its crown flattening as it widens to hold more of them; on the night (surface
 * 'night'), they stand in the section's own night, which joins the dark bands around it. A
 * flame is put down on the alcove's sill as it comes into view, its light comes up round the
 * amounts (Lamplight, added to the dark) with a little gold dust in it, and each figure warms
 * from the dark into the poster's gold as the light reaches it. Whom each is for reads under
 * its figure; several stand in a row that wraps, one under another on a phone. Under the
 * alcove, on the page: the lines, the call and its quiet note. Same props as ContributionPlain,
 * and `surface` ('paper' | 'night').
 */
export function ContributionLamp({ id, eyebrow, title, amounts, lines, cta, note, surface = 'paper' }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.6);
  return (
    <Section id={id} surface={surface} column={false} className={cx('contribution-lamp', `contribution-lamp--${surface}`)}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div ref={ref} className={cx('contribution-lamp__niche', lit && 'is-lit')}>
        <Lamplight className="contribution-lamp__light" lit={lit} blend="add" />
        <GoldDust className="contribution-lamp__dust" lit={lit} count={DUST} seed={3} />
        <dl className="contribution-lamp__amounts">
          {amounts.map((a, i) => (
            <div key={i} className="contribution-lamp__amount">
              <dt className="contribution-lamp__label t-label">{a.label}</dt>
              <dd className="contribution-lamp__value t-title">{a.value}</dd>
            </div>
          ))}
        </dl>
        <Ornament className="contribution-lamp__flame" name="flame" drawn={lit} />
      </div>
      {lines?.length > 0 && (
        <div className="contribution-lamp__lines">
          {lines.map((line, i) => (
            <p key={i} className="t-body">
              {line}
            </p>
          ))}
        </div>
      )}
      {cta && <SectionCta className="contribution-lamp__cta" cta={cta} />}
      {note && <p className="contribution-lamp__note t-body-s">{note}</p>}
    </Section>
  );
}
