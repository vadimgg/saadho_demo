import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { GoldDust } from '../../../components/program/GoldDust.jsx';
import { useBeadRises } from './useBeadRises.js';
import { useStrung } from './useStrung.js';
import './flow-vigil.css';

/**
 * Flow as a vigil: the night, from its first hour to sunrise, told as a mala. The moments are
 * beads on one stroke of the brush running down the night: each a rudraksha (or the marker the
 * content gives it), and the last, the culmination, the guru bead, a flame that is lit at dawn
 * in a lamp's light with a little gold dust in it. The ground follows the night: the violet of
 * the night above at the top, deepest in the moonless middle, warming into first light (the
 * rose of alpenglow) low behind the culmination, then back to the night's own dark at its
 * foot, so it meets whatever follows as a night section does. The `coda` is centred in the
 * dawn.
 *
 * The reader's scroll strings it: the thread is drawn down a line low on the screen as they
 * come down, each bead is put down as the thread reaches it, and the moment's words come up
 * from the dark into full ink before they rise into the reading, so no one waits for a word
 * or reads a dim one (flow-vigil.css). Once a moment has come to rest it is strung and stays
 * (useStrung); only the thread's tip below it still follows the scroll. The culmination's
 * flame is lit as it is strung, and the dawn comes up behind it. Where the scroll can't drive
 * it, each moment is strung as it comes into view, those arriving together one after another.
 *
 * On a phone the thread runs down the left, the words beside it. Where the section is wide
 * enough for two columns to read well, it runs down the middle, hanging from the head, the
 * moments alternating either side and each starting half way down the one before, and the
 * culmination is centred under it, the mala's guru bead. Same props as the kind's typedef (pages/program/programContent.js); a moment's
 * `time`, when the content gives one, is its label.
 * Reduced motion: a still ground, everything shown and lit.
 */
export function FlowVigil({ id, eyebrow, title, intro, moments, coda }) {
  const list = useRef(null);
  const items = useRef([]);
  const beads = useRef([]);
  const { strung, waits, scrollDriven } = useStrung(items, moments.length);
  const rises = useBeadRises(list, beads);
  const last = moments.length - 1;
  return (
    <Section id={id} surface="night" column={false} className="flow-vigil">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="flow-vigil__frame">
        <ol ref={list} className="flow-vigil__moments">
          {moments.map((m, i) => {
            const guru = i === last;
            const lit = i < strung;
            const mark = m.mark ?? (guru ? 'flame' : 'bead');
            // Driven by the scroll, the brush's marks stand drawn and the CSS draws them with
            // it; elsewhere they are painted on once strung
            const drawn = scrollDriven ? undefined : lit;
            return (
              <li
                key={i}
                ref={(el) => (items.current[i] = el)}
                className={cx('flow-vigil__moment', guru && 'flow-vigil__moment--guru', lit && 'is-strung')}
                style={{ '--i': i, '--n': waits[i], '--rise': rises[i] !== undefined ? `${rises[i]}px` : undefined }}
              >
                <span ref={(el) => (beads.current[i] = el)} className="flow-vigil__bead" aria-hidden="true">
                  <span className="flow-vigil__thread">
                    <Ornament className="flow-vigil__stroke" name="rule-l" stretch="down" drawn={drawn} />
                  </span>
                  {guru && (
                    <>
                      <span className="flow-vigil__lamp">
                        <Lamplight lit={lit} />
                      </span>
                      {/* A scatter that falls either side of the flame (the first falls all to its left) */}
                      <GoldDust className="flow-vigil__dust" lit={lit} seed={5} count={7} />
                    </>
                  )}
                  <Ornament className={cx('flow-vigil__marker', `flow-vigil__marker--${mark}`)} name={mark} drawn={drawn} />
                </span>
                {m.time && <p className="flow-vigil__time t-label">{m.time}</p>}
                <h3 className="flow-vigil__name t-heading">{m.name}</h3>
                {m.text && <p className="flow-vigil__text t-body">{m.text}</p>}
                {guru && <span className="flow-vigil__dawn" aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </div>
      {coda && <p className="flow-vigil__coda t-lede">{coda}</p>}
    </Section>
  );
}
