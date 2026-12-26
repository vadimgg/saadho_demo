import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useReadTo } from '../../../lib/hooks.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { GoldDust } from '../../../components/program/GoldDust.jsx';
import './process-threshold.css';

// The most gates that stand in one row where there is room: past it a doorway's words would
// be too narrow to read, and the colonnade goes on in rows of three
const ROW_MOST = 4;
// Where the sanctum counts as reached: its doorway well up the screen, so its light comes up
// while it is being looked at, not as it slips in at the foot
const LIGHT_AT = 0.7;

/**
 * Process as a threshold: each step a gateway passed through, as a temple's gates stand one
 * behind another on its axis toward the sanctum, the garbhagriha, where the lamp burns; the
 * doorways plain round arches cut in a wall, calm and architectural as Louis Kahn's arches at
 * IIM Ahmedabad. Each doorway is a soft shape in the page's colours: the dark of the temple's
 * inside, seen from the bright court, framed in a jamb of the rose sand, standing on its sill,
 * a stroke of the brush. In it, the step's place in the way, a numeral in the serif (or its
 * painted icon, gold on the dark it was painted for), and far down the axis behind it the
 * sanctum's light, seen through every gate and nearer and brighter at each, so the gates read
 * as openings one behind another, not panels. The last doorway opens onto the lit sanctum:
 * when the reading reaches it, its light comes up inside, the flame is put down, gold dust
 * drifts in it, and its light spills out over the sill onto the paper.
 *
 * On a phone the gates stand one after another, each doorway heading its step's words; with
 * room they stand side by side as a colonnade, a few in one row, more in rows of three. Same
 * props as ProcessPlain.
 * Reduced motion: the light still comes up (a change of light); nothing travels.
 */
export function ProcessThreshold({ id, eyebrow, title, intro, steps, cta, note }) {
  const sanctumRef = useRef([]);
  const lit = useReadTo(sanctumRef, LIGHT_AT);
  const last = steps.length - 1;
  return (
    <Section id={id} column={false} className="process-threshold">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="process-threshold__frame">
        <ol
          className={cx('process-threshold__gates', steps.length <= ROW_MOST && 'process-threshold__gates--row')}
          style={{ '--last': Math.max(1, last) }}
        >
          {steps.map((s, i) => {
            const sanctum = i === last;
            return (
              <li
                key={i}
                className={cx('process-threshold__gate', sanctum && 'process-threshold__gate--sanctum', sanctum && lit && 'is-lit')}
                style={{ '--i': i }}
              >
                <div
                  ref={sanctum ? (el) => (sanctumRef.current[0] = el) : undefined}
                  className="process-threshold__figure"
                  aria-hidden="true"
                >
                  {sanctum && (
                    <span className="process-threshold__spill">
                      <Lamplight lit={lit} />
                    </span>
                  )}
                  <span className="process-threshold__arch">
                    <span className="process-threshold__door">
                      {!sanctum && <span className="process-threshold__far" />}
                      {sanctum && (
                        <>
                          <span className="process-threshold__glow" />
                          <span className="process-threshold__lamp">
                            <Lamplight lit={lit} blend="add" />
                          </span>
                          <GoldDust className="process-threshold__dust" lit={lit} seed={3} count={6} />
                        </>
                      )}
                      {s.icon ? (
                        <img className="process-threshold__icon" src={s.icon} alt="" decoding="async" />
                      ) : sanctum ? (
                        <Ornament className="process-threshold__flame" name="flame" drawn={lit} />
                      ) : (
                        <span className="process-threshold__numeral t-title">{i + 1}</span>
                      )}
                    </span>
                  </span>
                  <Ornament className="process-threshold__sill" name="rule-m" stretch />
                </div>
                {s.label && <p className="process-threshold__label t-label">{s.label}</p>}
                <h3 className="process-threshold__title t-heading">{s.title}</h3>
                {s.text && <p className="process-threshold__text t-body">{s.text}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-threshold__note t-body-s">{note}</p>}
    </Section>
  );
}
