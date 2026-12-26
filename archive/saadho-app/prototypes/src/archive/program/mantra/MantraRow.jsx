import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { useOneRow } from './useOneRow.js';
import './mantra-row.css';

/**
 * The mantra in one row, then Om in its own light. Under the title the name is glossed word
 * by word on a ruled strip (MantraTerms, a spec sheet's line). The five syllables stand side
 * by side as one word, in columns ruled as the strip's are, each in Devanagari, large, with
 * its sound and its element under it; as the row comes into view they are written on from
 * left to right, one to a breath, as the mantra is said. Then the second beat, on a band of
 * pale gold from edge to edge: ॐ is written large
 * and the lamp's light comes up around it, gilding the band, and breathes (the diya's),
 * over the words that say what Om is. The paragraphs close it on the paper. However many
 * syllables, they share the row while they can: each column measures itself and the
 * Devanagari steps down to fit it; once a column's words can't fit (seven on a phone), the
 * row becomes two, as even as they can be (useOneRow). A syllable's emblem, once drawn,
 * stands over it. Same props as MantraPlain.
 */
export function MantraRow({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const rowRef = useRef(null);
  const written = useInView(rowRef, 0.6);
  const oneRow = useOneRow(rowRef);
  const bandRef = useRef(null);
  const lit = useInView(bandRef, 0.5);
  return (
    <Section id={id} className="mantra-row">
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-row__terms" terms={terms} />}
      />
      <ol
        ref={rowRef}
        className="mantra-row__five"
        data-split={oneRow ? undefined : ''}
        // Split, the first row takes the odd one, so the two rows are as even as they can be
        style={{ '--per-row': Math.ceil(syllables.length / 2) }}
      >
        {syllables.map((s, i) => (
          <li key={i} className="mantra-row__syllable" style={{ '--i': i }}>
            {s.emblem && <Emblem className="mantra-row__emblem" name={s.emblem} drawn={written} />}
            {s.script && <Invocation className="mantra-row__script" text={s.script} size="xxl" written={written} />}
            <span className={cx('mantra-row__sound', s.script ? 't-statement-m' : 't-statement-l')}>{s.sound}</span>
            {s.element && <span className="mantra-row__element t-label">{s.element}</span>}
          </li>
        ))}
      </ol>
      {bridge && <p className="mantra-row__bridge t-body">{bridge}</p>}
      {om && (
        <div ref={bandRef} className="mantra-row__band">
          <div className="mantra-row__om">
            <Lamplight lit={lit} blend="gild" />
            {om.script && <Invocation className="mantra-row__om-script" text={om.script} size="xxl" written={lit} />}
            <p className={cx('mantra-row__om-sound', om.script ? 't-statement-m' : 't-statement-l')}>{om.sound}</p>
          </div>
          {om.text && <p className="mantra-row__om-text t-statement-s">{om.text}</p>}
        </div>
      )}
      {body?.length > 0 && (
        <div className="mantra-row__body">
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
