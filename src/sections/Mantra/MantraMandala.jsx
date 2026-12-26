import { useCallback, useRef, useState } from 'react';
import { island } from '#lib/island.jsx';
import { withAccent } from '#lib/withAccent.jsx';
import { cx } from '#lib/cx.js';
import { useAutoCycle } from './useAutoCycle.js';
import { useInView, useMediaQuery } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Invocation } from './Invocation.jsx';
import './mantra-mandala.css';

// Beads of the mala between two syllables on the ring
const BEADS_BETWEEN = 2;

/**
 * The mantra as a yantra on clay: ॐ at the centre, the syllables in Devanagari on a ring around it,
 * evenly, however many there are, with beads of a mala between them, and each one's sound and
 * element outside the ring, where a seal's inscription runs. As it comes into view the mantra is
 * recited as it is said, Om first: ॐ is written at the centre and the lamp's light comes up there
 * with it and breathes; then each syllable is written in turn around the ring, clockwise from the
 * top, one to a breath, and the beads after it are touched.
 *
 * On a phone the clay is a band from edge to edge between the head and the paragraphs, holding the
 * figure, the syllables to choose from and the reading of the one chosen. On a laptop it is a disc
 * holding the figure alone, on the right, and the words stand on the left, with the choice and the
 * reading under the paragraphs, so the mantra is read beside the words about it, not under them.
 * The same elements either way: mantra-mandala.css lays them out.
 * The clay is `data-nav="dark"`, so the header turns smoky over it.
 */
export function MantraMandala({ id, eyebrow, title, titleEm, intro, syllables, om, body, bodyAccent }) {
  const ref = useRef(null);
  const recited = useInView(ref, 0.5);
  const n = syllables.length;
  // Where each syllable stands on the ring (a share of a turn, from the top, clockwise)
  const at = (i) => `${i / n}turn`;
  // Where the syllables carry a `meaning`, each can be chosen (hover, focus, tap), and what its
  // element is in the reader is read under the figure; a row of the sounds chooses too
  const [picked, setPicked] = useState(0);
  // The choice walks on by itself while the figure is on screen, until someone chooses for themselves
  const [chosen, setChosen] = useState(false);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  const walk = useCallback(() => setPicked((p) => (p + 1) % n), [n]);
  useAutoCycle(ref, n, walk, { stopped: chosen, off: calm });
  const choose = (i) => {
    setChosen(true);
    setPicked(i);
  };
  const meant = syllables.some((s) => s.meaning);
  const meanings = meant && (
    <div className="mantra-mandala__meanings">
      <div className="mantra-mandala__chooser" role="group" aria-label="The syllables">
        {syllables.map((s, i) => (
          <button
            key={i}
            type="button"
            className="mantra-mandala__choice"
            lang={s.script ? 'sa' : undefined}
            aria-label={[s.sound, s.element].filter(Boolean).join(', ')}
            aria-pressed={i === picked}
            onClick={() => choose(i)}
          >
            {s.script || s.sound}
          </button>
        ))}
      </div>
      <div className="mantra-mandala__readings" aria-live="polite">
        {syllables.map((s, i) => (
          <div key={i} className="mantra-mandala__meaning" data-on={i === picked || undefined} aria-hidden={i !== picked}>
            <p className="mantra-mandala__meaning-name t-title-s">
              {s.element || s.sound}
              {s.elementScript && (
                <>
                  {' · '}
                  <span className="mantra-mandala__meaning-sa" lang="sa">
                    {s.elementScript}
                  </span>
                </>
              )}
            </p>
            {s.meaning && <p className="mantra-mandala__meaning-text t-highlight">{withAccent(s.meaning, s.meaning.split(':')[0] + ':', 'mantra-mandala__lead')}</p>}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <Section id={id} column={false} className="mantra-mandala">
      <div className="mantra-mandala__layout">
        <SectionHead className="mantra-mandala__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
        <div className="mantra-mandala__band" data-nav="dark">
          <div className="mantra-mandala__disc" data-nav="dark">
            <div ref={ref} className={cx('mantra-mandala__figure', om && 'mantra-mandala__figure--om')} style={{ '--n': n }}>
              <Lamplight className="mantra-mandala__light" lit={recited} blend="add" />
              {om && (
                <div className="mantra-mandala__om">
                  {om.script ? (
                    <>
                      <Invocation className="mantra-mandala__om-script" text={om.script} written={recited} />
                      <span className="visually-hidden">{om.sound}</span>
                    </>
                  ) : (
                    <p className="t-statement-l">{om.sound}</p>
                  )}
                </div>
              )}
              <ol className="mantra-mandala__ring">
                {syllables.map((s, i) => (
                  <li key={i} className="mantra-mandala__syllable" style={{ '--i': i, '--a': at(i) }} data-picked={i === picked || undefined}>
                    <span className="mantra-mandala__halo" aria-hidden="true" />
                    {meant && (
                      <button
                        type="button"
                        className="mantra-mandala__pick"
                        aria-pressed={i === picked}
                        aria-label={[s.sound, s.element].filter(Boolean).join(', ')}
                        onClick={() => choose(i)}
                        onPointerEnter={() => choose(i)}
                        onFocus={() => choose(i)}
                      />
                    )}
                    {s.script ? (
                      <Invocation className="mantra-mandala__script" text={s.script} written={recited} />
                    ) : (
                      <span className="mantra-mandala__script t-statement-l">{s.sound}</span>
                    )}
                    <span className="mantra-mandala__reading">
                      {s.script && <span className="mantra-mandala__sound t-statement-s">{s.sound}</span>}
                      {s.element && <span className="mantra-mandala__element t-label">{s.element}</span>}
                    </span>
                  </li>
                ))}
              </ol>
              <span className="mantra-mandala__beads" aria-hidden="true">
                {syllables.flatMap((_, i) =>
                  Array.from({ length: BEADS_BETWEEN }, (_, k) => {
                    const f = (k + 1) / (BEADS_BETWEEN + 1);
                    // Between this syllable and the next, touched after it is said
                    return (
                      <span
                        key={`${i}-${k}`}
                        className="mantra-mandala__bead"
                        style={{ '--a': `${(i + f) / n}turn`, '--i': i + f }}
                      >
                        <Ornament name="dot" drawn={recited} />
                      </span>
                    );
                  }),
                )}
              </span>
            </div>
          </div>
          {meanings}
        </div>
        {body.length > 0 && (
          <div className="mantra-mandala__body">
            {/* The first paragraph in the sans; any after it (the line that closes the words) in the serif */}
            {body.map((p, i) => (
              <p key={i} className={i > 0 ? 't-highlight' : 't-lede'}>
                {withAccent(p, bodyAccent, 'mantra-mandala__accent')}
              </p>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

export default island(MantraMandala);
