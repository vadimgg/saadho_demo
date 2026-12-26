import { useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { afterTransitions } from '../../../lib/motion.js';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { useWalk } from '../../../components/program/steps/useWalk.js';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { ELEMENT_PAINTINGS, HALO_PAINTING } from './elementPaintings.js';
import './mantra-painted.css';

// A band of the painting's image, its room kept by its size before it loads. Fetched with the
// page, not when it nears the screen, so it is there when its part is said and the paint
// blooms on it, not on nothing
const bandOf = (p) => ({ src: p.src, width: p.width, height: p.height, decoding: 'async', fetchPriority: 'low' });

/**
 * The mantra as the client's watercolour of the elements, read down in its own order, Aum
 * Namah Shivaya, as MantraStupa's column is, and lettered as the client's picture of it is: ॐ
 * written in its ring of gold, then each syllable's element painted (elementPaintings.js:
 * earth's peaks, water's wave, fire's lotus of flame, air's veils of wind, space's galaxy),
 * small, one under the other with air between, a thread of gold running down them. Each
 * syllable is written in gold on its painting, on the thread, in a soft bloom of light that
 * lifts it off the paint; under each, a quiet caption in the serif's capitals: its sound and
 * its element (NA · EARTH), and ॐ's name (AUM).
 *
 * Each part is said as it comes up into view (useWalk: once said, it stays): its paint blooms
 * out from its heart as a wash spreads on wet paper, the light comes up under its syllable,
 * then the syllable is written and its caption comes up with it; ॐ's lamp comes up first and
 * then breathes. A part is said only once the paint of the one before has come up (its fade,
 * half a syllable's breath in the CSS), so parts that come into view together (a tall screen,
 * a fast scroll, a page opened partway down) are said one after another, quickly enough to
 * keep up with a reader's scroll, and the mantra is always said in its order. The bridge closes the column; what Om is and the paragraphs
 * follow.
 *
 * Same props as MantraPlain; a syllable is painted when its `form` names one of the five.
 */
export function MantraPainted({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const parts = useRef([]);
  const { reached } = useWalk(parts);
  const [said, setSaid] = useState(0);
  const lead = om ? 1 : 0;

  // Say the next part reached once the one before has come up: the CSS keeps the pace. One
  // already scrolled up off the screen (a fast scroll) holds nothing up: there is nothing to see
  useEffect(() => {
    if (said >= reached) return;
    const before = parts.current[said - 1];
    const paint = before?.querySelector('.mantra-painted__paint');
    const gone = before && before.getBoundingClientRect().bottom < 0;
    let live = true;
    const ready = gone ? Promise.resolve() : afterTransitions(before, (t) => t.effect?.target === paint && t.transitionProperty === 'opacity');
    ready.then(() => live && setSaid((n) => (n === said ? said + 1 : n)));
    return () => {
      live = false;
    };
  }, [said, reached]);
  const part = (i) => (el) => (parts.current[i] = el);
  const room = (p) => p && { '--heart': p.heart, '--caption': p.caption };

  return (
    <Section id={id} className="mantra-painted">
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-painted__terms" terms={terms} />}
      />
      <ol className="mantra-painted__column">
        {om && (
          <li ref={part(0)} className={cx('mantra-painted__part', 'mantra-painted__part--om', said > 0 && 'is-said')} style={room(HALO_PAINTING)}>
            <Lamplight className="mantra-painted__light" lit={said > 0} />
            <img className="mantra-painted__paint" {...bandOf(HALO_PAINTING)} alt="" />
            {om.script && (
              <div className="mantra-painted__seat">
                <Invocation className="mantra-painted__script" text={om.script} size="xxl" written={said > 0} />
              </div>
            )}
            <p className="mantra-painted__caption">{om.sound}</p>
          </li>
        )}
        {syllables.map((s, i) => {
          const at = i + lead;
          const painting = ELEMENT_PAINTINGS[s.form];
          return (
            <li
              key={i}
              ref={part(at)}
              className={cx('mantra-painted__part', !painting && 'mantra-painted__part--bare', at < said && 'is-said')}
              style={room(painting)}
            >
              {painting && <img className="mantra-painted__paint" {...bandOf(painting)} alt="" />}
              {s.script && (
                <div className="mantra-painted__seat">
                  <Invocation className="mantra-painted__script" text={s.script} size="xxl" written={at < said} />
                </div>
              )}
              <p className="mantra-painted__caption">
                <span>{s.sound}</span>
                {s.element && <span className="mantra-painted__element">{s.element}</span>}
              </p>
            </li>
          );
        })}
      </ol>
      {bridge && <p className="mantra-painted__bridge t-body">{bridge}</p>}
      {om?.text && <p className="mantra-painted__om-text t-statement-s">{om.text}</p>}
      {body?.length > 0 && (
        <div className="mantra-painted__body">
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

