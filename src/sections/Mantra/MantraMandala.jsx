import { useCallback, useRef, useState } from 'react';
import { island } from '#lib/island.jsx';
import { SECTION_SPLIT } from '#lib/breakpoints.js';
import { withAccent } from '#lib/withAccent.jsx';
import { cx } from '#lib/cx.js';
import { useAutoCycle } from './useAutoCycle.js';
import { useInView, useMediaQuery } from '#lib/hooks.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Invocation } from '#sections/Prose/Invocation.jsx';
import { MantraTerms } from './MantraTerms.jsx';
import './mantra-mandala.css';

// Beads of the mala between two syllables on the ring
const BEADS_BETWEEN = 2;

/**
 * The mantra as a yantra, on a band from edge to edge: ॐ at the centre, the
 * syllables in Devanagari on a ring around it, evenly, however many there are, with beads of
 * a mala between them, and each one's sound and element outside the ring, where a seal's
 * inscription runs. As the band comes into view the mantra is recited as it is said, Om
 * first: ॐ is written at the centre and the lamp's light comes up there with it and breathes
 * (the diya's on the invitation's clay; Apple Watch Breathe's one calm figure); then each
 * syllable is written in turn around the ring, clockwise from the top, one to a breath, and
 * the beads after it are touched. The
 * name is glossed under the title (MantraTerms), and the band closes on the bridge, under the
 * figure; what Om is and the paragraphs follow on the paper. A syllable's emblem, once drawn,
 * stands outside the ring over its reading. The head (with its intro) comes first, then what Om
 * is (`om.text`, the line the paragraph turns on, in the serif), all on the paper, and the
 * paragraphs; on a phone the band comes between that line and the paragraphs, with the syllables to
 * choose from and their readings in it; on a laptop the words stand on the left, with the choice and
 * the reading under the paragraphs, and the band, as a card of its colour holding the figure alone, on
 * the right, so the mantra is read beside the words about it, not under them.
 * Props: the kind's typedef
 * (pages/program/programContent.js).
 *
 * tone: the band's colour, a design choice rather than content.
 *   Archive: 'gold' is for the archived mandala-gold (src/archive/program/mantra/); live is 'clay'.
 *   'clay': cream words on clay, the light added to it (screen) as the invitation's diya's;
 *           the band is `data-nav="dark"`, so the header turns smoky over it.
 *   'gold': clay words on a pale gold, the light gilding it (overlay); dark words, so the
 *           header stays light glass over it.
 */
export function MantraMandala({ id, eyebrow, title, titleEm, terms, intro, syllables, bridge, om, body, bodyAccent, tone = 'clay' }) {
  const ref = useRef(null);
  const recited = useInView(ref, 0.5);
  // On a laptop what Om is stands with the words about the mantra, not inside its band
  const beside = useMediaQuery(SECTION_SPLIT);
  const n = syllables.length;
  // Where each syllable stands on the ring (a share of a turn, from the top, clockwise)
  const at = (i) => `${i / n}turn`;
  // Where the syllables carry a `meaning`, each can be chosen (hover, focus, tap), and what its
  // element is in the reader is read under the figure, in the band; a row of the sounds chooses too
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
  const head = (
    <SectionHead
      className="mantra-mandala__head"
      id={id}
      eyebrow={eyebrow}
      title={title}
      titleEm={titleEm}
      intro={intro}
      align="center"
      mark={<MantraTerms className="mantra-mandala__terms" terms={terms} align={beside ? 'start' : 'center'} />}
    />
  );
  // What Om is and the words about the sadhana
  const omText = om?.text && (
    <p className={cx('mantra-mandala__om-text t-highlight', beside && 'mantra-mandala__om-text--beside')}>{om.text}</p>
  );
  const bodyText = body?.length > 0 && (
    <div className="mantra-mandala__body">
      {/* The first paragraph in the sans; any after it (the line that closes the words) in the serif */}
      {body.map((p, i) => (
        <p key={i} className={i > 0 ? 't-highlight' : 't-lede'}>
          {withAccent(p, bodyAccent, 'mantra-mandala__accent')}
        </p>
      ))}
    </div>
  );
  return (
    <Section id={id} column={false} className={cx('mantra-mandala', `mantra-mandala--${tone}`)}>
      <div className="mantra-mandala__layout">
      {head}
      {!beside && omText}
      <div className="mantra-mandala__band" data-nav={tone === 'clay' ? 'dark' : undefined}>
        <div ref={ref} className={cx('mantra-mandala__figure', om && 'mantra-mandala__figure--om')} style={{ '--n': n }}>
          <Lamplight className="mantra-mandala__light" lit={recited} blend={tone === 'clay' ? 'add' : 'gild'} />
          {om && (
            <div className="mantra-mandala__om">
              {om.script ? (
                <>
                  <Invocation className="mantra-mandala__om-script" text={om.script} size="xxl" written={recited} />
                  <span className="visually-hidden">{om.sound}</span>
                </>
              ) : (
                <p className="mantra-mandala__om-sound t-statement-l">{om.sound}</p>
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
                  <Invocation className="mantra-mandala__script" text={s.script} size="xxl" written={recited} />
                ) : (
                  <span className="mantra-mandala__script t-statement-l">{s.sound}</span>
                )}
                <span className="mantra-mandala__reading">
                  {s.emblem && <Emblem className="mantra-mandala__emblem" name={s.emblem} drawn={recited} />}
                  {s.script && <span className={cx('mantra-mandala__sound', beside ? 't-statement-m' : 't-statement-s')}>{s.sound}</span>}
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
        {!beside && meanings}
        {bridge && <p className="mantra-mandala__bridge t-body">{bridge}</p>}
      </div>
      {beside && omText}
      {bodyText}
      {beside && meanings}
      </div>
    </Section>
  );
}

export default island(MantraMandala);
