import { useCallback, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useFocusCount } from '../../../lib/hooks.js';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { TattvaForm } from './TattvaForm.jsx';
import './mantra-index.css';

// Where a row counts as read: four fifths down the screen, as it comes up from below
const READ_LINE = 0.8;

/**
 * The mantra as an index: one ruled line of a ledger to each syllable, as a fine catalogue
 * sets its pieces (Aesop's ingredients, a type foundry's specimen of a glyph): the syllable
 * in Devanagari at a display size on the left, its sound and its element in the middle, and
 * the element's form (TattvaForm) on the right, as the key a map gives its symbols. ॐ leads,
 * in the lamp's light, as it is said first. Each line is tinted, very faintly, with its
 * element's colour from the side its form stands on, so the five read as one quiet spectrum,
 * earth to space.
 *
 * As the reader reaches each line its form is drawn, its syllable written and its tint comes
 * up, one line at a time, the way the mantra is said. On a laptop the ledger turns into a
 * row of columns between fine rules, a spec sheet, ॐ first. The bridge is its caption; what
 * Om is and the paragraphs follow.
 *
 * Same props as MantraPlain; a syllable's `form` is drawn when it names one of the five.
 */
export function MantraIndex({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const rows = useRef([]);
  const line = useCallback(() => window.innerHeight * READ_LINE, []);
  const read = useFocusCount(rows, line);
  const lead = om ? 1 : 0;
  const row = (i) => (el) => (rows.current[i] = el);

  return (
    <Section id={id} column={false} className="mantra-index">
      <SectionHead
        className="mantra-index__head"
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-index__terms" terms={terms} />}
      />
      <div className="mantra-index__sheet">
        <ol className="mantra-index__ledger">
          {om && (
            <li ref={row(0)} className={cx('mantra-index__row', 'mantra-index__row--om', read > 0 && 'is-read')}>
              <span className="mantra-index__glyph">
                <Lamplight className="mantra-index__light" lit={read > 0} />
                {om.script && <Invocation className="mantra-index__script" text={om.script} size="xxl" written={read > 0} />}
              </span>
              <span className="mantra-index__reading">
                <span className="mantra-index__sound t-statement-m">{om.sound}</span>
              </span>
            </li>
          )}
          {syllables.map((s, i) => {
            const at = i + lead;
            return (
              <li key={i} ref={row(at)} className={cx('mantra-index__row', at < read && 'is-read')} data-tattva={s.form}>
                <span className="mantra-index__glyph">
                  {s.script && <Invocation className="mantra-index__script" text={s.script} size="xxl" written={at < read} />}
                </span>
                <span className="mantra-index__reading">
                  <span className="mantra-index__sound t-statement-m">{s.sound}</span>
                  {s.element && <span className="mantra-index__element t-label">{s.element}</span>}
                </span>
                <TattvaForm className="mantra-index__form" name={s.form} drawn={at < read} />
              </li>
            );
          })}
        </ol>
        {bridge && <p className="mantra-index__bridge t-body-s">{bridge}</p>}
      </div>
      {om?.text && <p className="mantra-index__om-text t-statement-s">{om.text}</p>}
      {body?.length > 0 && (
        <div className="mantra-index__body">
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
