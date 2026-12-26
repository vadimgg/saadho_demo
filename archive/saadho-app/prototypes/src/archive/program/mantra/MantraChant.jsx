import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { MantraChantHud } from './MantraChantHud.jsx';
import { useChant } from './useChant.js';
import './mantra-chant.css';

/**
 * The mantra as a scroll, chanted one syllable to a stage, from morning into the night. The
 * head stands on the paper, the name glossed under the title (MantraTerms). Then each
 * syllable has a stage of most of a screen to itself, its Devanagari the screen's figure
 * (a lookbook's one thing to a screen), written on as it rises into view, its sound under it
 * and its element in small capitals; a syllable without Devanagari has its sound for a figure.
 * Behind the stages one field of colour holds still while they pass (an award site's pinned
 * stage), and its light changes with each syllable chanted: the hour of each stage follows
 * from its place in the chant, so the paper turns gold through the day, the sun sets into
 * clay and the last stages are night (the Sadhguru app's flat colour chapters, as a sky
 * clock); by night the words turn cream and the field is `data-nav="dark"`, so the header
 * turns smoky over it. Om's stage is the night itself: ॐ written large in gold, the lamp's
 * light coming up behind it and breathing, and what Om is beneath. Meanwhile the mantra
 * assembles at the foot of the screen (MantraChantHud: a game's HUD), each syllable lit as it
 * is chanted. The night then lifts into the paper again, where the bridge and the paragraphs
 * close it. On a laptop the stages are shorter and the words stand beside the figure. A
 * syllable's emblem, once drawn, is painted over its words. Same props as MantraPlain.
 */
export function MantraChant({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const chantRef = useRef(null);
  const stagesRef = useRef([]);
  const n = syllables.length;
  const { at, reached, shown, night, depth } = useChant(chantRef, stagesRef, n + (om ? 1 : 0));
  const stage = (i) => (el) => {
    stagesRef.current[i] = el;
  };
  const omReached = reached >= n;
  return (
    <Section id={id} column={false} className="mantra-chant">
      <div className="mantra-chant__column">
        <SectionHead
          id={id}
          eyebrow={eyebrow}
          title={title}
          intro={intro}
          className="mantra-chant__head"
          mark={<MantraTerms className="mantra-chant__terms" terms={terms} />}
        />
      </div>
      <div ref={chantRef} className="mantra-chant__chant" data-hour={night ? 'night' : 'day'} style={{ '--depth': depth }}>
        <div className="mantra-chant__night">
          <div className="mantra-chant__sky" aria-hidden="true">
            <div className="mantra-chant__field" data-nav={night ? 'dark' : undefined} />
          </div>
          <ol className="mantra-chant__stages">
            {syllables.map((s, i) => (
              <li key={i} ref={stage(i)} className={cx('mantra-chant__stage', i <= reached && 'is-reached')}>
                {s.script ? (
                  <Invocation className="mantra-chant__figure" text={s.script} size="xxl" written={i <= reached} />
                ) : (
                  <span className="mantra-chant__figure mantra-chant__figure--sound t-display">{s.sound}</span>
                )}
                <span className="mantra-chant__words">
                  {s.emblem && <Emblem className="mantra-chant__emblem" name={s.emblem} drawn={i <= reached} />}
                  {s.script && <span className="mantra-chant__sound t-statement-l">{s.sound}</span>}
                  {s.element && <span className="mantra-chant__element t-label">{s.element}</span>}
                </span>
              </li>
            ))}
          </ol>
          {om && (
            <div ref={stage(n)} className={cx('mantra-chant__stage mantra-chant__stage--om', omReached && 'is-reached')}>
              <div className="mantra-chant__om">
                <Lamplight lit={omReached} />
                {om.script ? (
                  <Invocation className="mantra-chant__figure mantra-chant__figure--om" text={om.script} size="xxl" written={omReached} />
                ) : (
                  <p className="mantra-chant__figure mantra-chant__figure--sound t-display">{om.sound}</p>
                )}
              </div>
              <div className="mantra-chant__words">
                {om.script && <p className="mantra-chant__sound t-statement-l">{om.sound}</p>}
                {om.text && <p className="mantra-chant__om-text t-statement-s">{om.text}</p>}
              </div>
            </div>
          )}
        </div>
        <div className="mantra-chant__dawn" aria-hidden="true">
          <span className="mantra-chant__dusk" data-nav="dark" />
        </div>
      </div>
      <MantraChantHud syllables={syllables} om={om} at={at} shown={shown} night={night} />
      {(bridge || body?.length > 0) && (
        <div className="mantra-chant__column mantra-chant__after">
          {bridge && <p className="mantra-chant__bridge t-statement-m">{bridge}</p>}
          {body?.map((p, i) => (
            <p key={i} className="mantra-chant__body t-body">
              {p}
            </p>
          ))}
        </div>
      )}
    </Section>
  );
}
