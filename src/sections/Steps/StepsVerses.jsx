import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { focusVars } from '#sections/parts/focusVars.js';
import { useWalk } from './useWalk.js';
import './steps-verses.css';

/**
 * Steps as verses, led by when each happens rather than by a number: its label ("Day 1") in clay
 * capitals, as a section's label leads its title, coming up as the reader comes to it, then its
 * title in the serif's heading and its words in the body's sans; between two verses, the brush's
 * divider (rule-left · dot · rule-right) is drawn out from its dab.
 *
 * The last step is the night the others lead to, on a band of night from edge to edge
 * (`data-nav="dark"`, so the header turns smoky over it). Its painting (`backdrop`) is that night, its
 * subject (the tripundra) standing where a label would, its mist behind the title and words, lit as
 * it is reached and breathing after; without a painting, a flame stands there in a lamp's light.
 * With nothing after it (no call, no note), the band is the section's foot, so it runs on into a dark
 * section below rather than leaving a strip of sand between them. On a laptop the verses before it
 * stand in a row, over the band.
 *
 * A section of one step with a painting is just the night: the band alone, without a head, its
 * title the section's heading (a line break in it stands), so it can follow another section's
 * steps as their arrival.
 */
export function StepsVerses({ id, eyebrow, title, titleEm, intro, steps, cta, note }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  // The night is the last step, after others, or alone: then it is the whole section
  const lone = last === 0;
  const hasNight = !lone || Boolean(steps[0].backdrop);
  const nightFoot = hasNight && !cta && !note;
  const painting = hasNight ? steps[last].backdrop : undefined;
  return (
    <Section id={id} surface="sand" column={false} className={cx('steps-verses', nightFoot && 'steps-verses--night-foot', lone && hasNight && 'steps-verses--lone')}>
      {!(lone && hasNight) && <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />}
      <div className="steps-verses__frame">
        <ol className="steps-verses__steps" style={{ '--from': from }}>
          {steps.map((s, i) => {
            const night = i === last && hasNight;
            const read = i < reached;
            return (
              <li
                key={i}
                ref={(el) => (rows.current[i] = el)}
                className={cx('steps-verses__step', night && 'steps-verses__step--night', night && painting && 'steps-verses__step--painted')}
                data-nav={night ? 'dark' : undefined}
                style={{ '--i': i }}
              >
                {i > 0 && !night && (
                  <span className="steps-verses__divider" aria-hidden="true">
                    <Ornament className="steps-verses__rule" name="rule-left" drawn={read} />
                    <Ornament className="steps-verses__dot" name="dot" drawn={read} />
                    <Ornament className="steps-verses__rule" name="rule-right" drawn={read} />
                  </span>
                )}
                {night && painting ? (
                  <div
                    className="steps-verses__lamp steps-verses__lamp--painted"
                    aria-hidden="true"
                    style={focusVars(painting)}
                  >
                    <img className={cx('steps-verses__painting', read && 'is-lit')} src={painting.src} alt="" decoding="async" />
                    <Lamplight lit={read} blend="add" />
                  </div>
                ) : night ? (
                  <div className="steps-verses__lamp" aria-hidden="true">
                    <span className="steps-verses__glow">
                      <Lamplight lit={read} />
                    </span>
                    <Ornament className="steps-verses__flame" name="flame" drawn={read} />
                  </div>
                ) : (
                  <p className={cx('steps-verses__when t-label', read && 'is-read')}>{s.label}</p>
                )}
                {night && lone ? (
                  <h2 className="steps-verses__title t-title-s" id={headingId(id)}>{s.title}</h2>
                ) : (
                  <h3 className="steps-verses__title t-heading">{s.title}</h3>
                )}
                {s.text && <p className={cx('steps-verses__text', night ? 't-body-l' : 't-body')}>{s.text}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      <SectionCta cta={cta} note={note} />
    </Section>
  );
}

export default island(StepsVerses);
