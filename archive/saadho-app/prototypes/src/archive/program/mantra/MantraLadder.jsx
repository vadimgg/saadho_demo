import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import './mantra-ladder.css';

/**
 * The mantra as a ladder, read downward as it is chanted: ॐ large at its head, in the lamp's
 * light, then one ruled row to each syllable (Aesop's rows of ingredients): the syllable in
 * Devanagari, large, on one side of a centred axis, so the five read downward as the mantra
 * written in a column; its sound over its element on the other; and on the axis a dab of
 * the brush, as a mala's bead is touched. As the ladder comes into view it
 * is chanted: ॐ is written and lit, then each row in turn, its bead put down and its
 * syllable written after it, one to a breath (the Celestial Brush of Ōkami, which draws what
 * it names). The name is glossed under the title (MantraTerms); what Om is and the
 * paragraphs follow the ladder. A syllable's emblem, once drawn, takes its bead's place.
 * Same props as MantraPlain.
 */
export function MantraLadder({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const ref = useRef(null);
  const chanted = useInView(ref, 0.2);
  return (
    <Section id={id} className="mantra-ladder">
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-ladder__terms" terms={terms} />}
      />
      <div ref={ref} className={cx('mantra-ladder__chant', om && 'mantra-ladder__chant--om')}>
        {om && (
          <div className="mantra-ladder__om">
            <Lamplight lit={chanted} />
            {om.script && <Invocation className="mantra-ladder__om-script" text={om.script} size="xxl" written={chanted} />}
            <p className={cx('mantra-ladder__om-sound', om.script ? 't-statement-m' : 't-statement-l')}>{om.sound}</p>
          </div>
        )}
        <ol className="mantra-ladder__rows">
          {syllables.map((s, i) => (
            <li key={i} className="mantra-ladder__row" style={{ '--i': i }}>
              {s.script ? (
                <Invocation className="mantra-ladder__script" text={s.script} size="xxl" written={chanted} />
              ) : (
                <span className="mantra-ladder__script t-statement-l">{s.sound}</span>
              )}
              {s.emblem ? (
                <Emblem className="mantra-ladder__emblem" name={s.emblem} drawn={chanted} />
              ) : (
                <Ornament className="mantra-ladder__bead" name="dot" drawn={chanted} />
              )}
              <span className="mantra-ladder__reading">
                {s.script && <span className="mantra-ladder__sound t-statement-m">{s.sound}</span>}
                {s.element && <span className="mantra-ladder__element t-label">{s.element}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
      {bridge && <p className="mantra-ladder__bridge t-body">{bridge}</p>}
      {om?.text && <p className="mantra-ladder__om-text t-statement-s">{om.text}</p>}
      {body?.length > 0 && (
        <div className="mantra-ladder__body">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
    </Section>
  );
}
