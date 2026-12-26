import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { whenOf } from './stepDays.js';
import { useWalk } from './useWalk.js';
import './steps-verses.css';

/**
 * Steps as verses (the numbered rows of the Stitch pages, made ours), but led by when each
 * happens rather than by a number: "Day 1", "Days 1 – 42", "Five Sundays", in clay capitals,
 * as a section's label leads its title, and coming up as the reader comes to it, then its title
 * in the serif's heading and its words in the body's sans; between two
 * verses, the brush's divider (rule-left · dot · rule-right) is drawn out from its dab. The last step is the night the others lead to: it
 * is set on a band of night from edge to edge (`data-nav="dark"`, so the header turns smoky
 * over it), and in place of a number it has a lamp: its marker (a flame by default), put down
 * as it is reached, whose light comes up around it and breathes.
 * Night is the section's own here, not a surface: MahaShivRatri is the Great Night, and it is
 * one held moment at the foot of the sand. With nothing after it (no call, no note), the band
 * is the section's foot, so it runs on into a dark section below rather than leaving a strip
 * of sand between them. On a laptop the verses before it stand in a row, over the band. Same
 * props as the steps kind (programContent.js), plus `span` for the times; of the markers only the last step's is drawn.
 * Archive: figure 'mark' (the default, the flame) is the archived 'verses' design
 * (src/archive/program/steps/designs.js); the live 'vibhuti' (components/program/sections.js) is
 * 'painting', and keeps the marker only for a last step with no painting.
 * A section of one step is just the night: the band alone, without a head, its title the
 * section's heading (H3; a line break in it stands), so it can follow another design's steps (a line of days) as their arrival.
 * figure: what stands at the head of the night, 'mark' (the default: the last step's marker,
 *   in a lamp's light) or 'painting': the last step's painting (its `backdrop`) is the night,
 *   its subject (the tripundra) standing where the marker would, lit and breathing as the
 *   marker's light does, its mist behind the title and words. A last step without one keeps
 *   its marker.
 */
export function StepsVerses({ id, eyebrow, title, titleEm, intro, span, steps, cta, note, figure = 'mark' }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  // The night is the last step, after others, or alone: then it is the whole section
  const lone = last === 0;
  const hasNight = !lone || Boolean(steps[0].backdrop);
  const nightFoot = hasNight && !cta && !note;
  const painting = figure === 'painting' && hasNight ? steps[last].backdrop : undefined;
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
                    style={painting.focus && { '--focus-x': painting.focus.x, '--focus-y': painting.focus.y }}
                  >
                    <img className={cx('steps-verses__painting', read && 'is-lit')} src={painting.src} alt="" decoding="async" />
                    <Lamplight lit={read} blend="add" />
                  </div>
                ) : night ? (
                  <div className="steps-verses__lamp" aria-hidden="true">
                    <span className="steps-verses__glow">
                      <Lamplight lit={read} />
                    </span>
                    <Ornament className="steps-verses__flame" name={s.mark ?? 'flame'} drawn={read} />
                  </div>
                ) : (
                  <p className={cx('steps-verses__when t-label', read && 'is-read')}>{s.label ?? whenOf(s, span)}</p>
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
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-verses__note t-body-s">{note}</p>}
    </Section>
  );
}

export default island(StepsVerses);
