import { useCallback, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useFocusCount, useInView, useMediaQuery } from '../../../lib/hooks.js';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { TattvaForm } from './TattvaForm.jsx';
import './mantra-stupa.css';

// Where a beat of the scroll counts as reached: a little below the middle of the screen,
// where the eye rests on the held figure
const BEAT_LINE = 0.62;

// A screen tall enough to hold the figure in view while the page scrolls on under it; a
// phone on its side is not, and sees the figure built at once as it comes into view
const HOLDS = '(min-height: 34rem)';

/**
 * The mantra as a column of the elements, read down from ॐ in its own order, Om Namah
 * Shivaya: ॐ at the head in the lamp's light, its name under it, then a tier to each
 * syllable, Na at the top to Ya at the foot, each holding its syllable in Devanagari inside
 * its element's form (TattvaForm: earth's square, water's crescent, fire's triangle, air's
 * circle, space's egg), the sound on one side and the element on the other, so every tier
 * reads across as one line: Na · न · Earth. (It began as a stupa built from the ground up,
 * whence its name; the client chose the mantra's order, top to bottom.)
 *
 * On a night band, the figure is held in view (sticky, as Apple's product pages hold their
 * object) while the page scrolls on through one beat per syllable: the first writes ॐ and
 * brings up its light, a soft aura that then breathes, as the mantra begins with Om; then
 * each beat lays the next tier down, its line drawn round, its syllable written and its words
 * brought up. Until then, the column's under-drawing shows faintly, so the reader sees what
 * is coming. Scrolling back takes the tiers away again. Where the screen is too short to hold
 * it, the figure is built as it comes into view, in the same order, one syllable to a breath
 * after Om. The bridge closes the band; what Om is and the paragraphs follow on the paper.
 *
 * Same props as MantraPlain; a syllable's `form` is drawn when it names one of the five.
 */export function MantraStupa({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const beats = useRef([]);
  const figure = useRef(null);
  const line = useCallback(() => window.innerHeight * BEAT_LINE, []);
  const reached = useFocusCount(beats, line);
  const holds = useMediaQuery(HOLDS);
  const seen = useInView(figure, 0.4);
  const n = syllables.length;
  const lead = om ? 1 : 0;
  const steps = n + lead;
  // How far the mantra has been said: by the scroll while it is held, or all of it where it
  // can't be (its turns then paced by the CSS). ॐ first, then the syllables in order
  const laid = holds ? reached : seen ? steps : 0;
  const crowned = Boolean(om) && laid > 0;
  const said = (i) => i + lead < laid;

  return (
    <Section id={id} className="mantra-stupa">
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-stupa__terms" terms={terms} />}
      />
      <div className="mantra-stupa__band" data-nav="dark">
        <div className={cx('mantra-stupa__track', holds && 'is-held')}>
          <div className="mantra-stupa__stage">
            <div ref={figure} className={cx('mantra-stupa__figure', om && 'mantra-stupa__figure--om')} style={{ '--n': n }}>
              {om && (
                <div className={cx('mantra-stupa__crown', crowned && 'is-laid')}>
                  <Lamplight className="mantra-stupa__light" lit={crowned} blend="add" />
                  {om.script ? (
                    <>
                      <Invocation className="mantra-stupa__om" text={om.script} size="xxl" written={crowned} />
                      <span className="mantra-stupa__om-name t-label">{om.sound}</span>
                    </>
                  ) : (
                    <p className="mantra-stupa__om-sound t-statement-l">{om.sound}</p>
                  )}
                </div>
              )}
              <ol className="mantra-stupa__tiers">
                {syllables.map((s, i) => (
                  <li key={i} className={cx('mantra-stupa__tier', said(i) && 'is-laid')} data-tattva={s.form} style={{ '--i': i }}>
                    <span className="mantra-stupa__sound t-statement-s">{s.sound}</span>
                    <span className="mantra-stupa__seat">
                      <TattvaForm className="mantra-stupa__form" name={s.form} drawn={said(i)} ghost />
                      {s.script && <Invocation className="mantra-stupa__script" text={s.script} size="xxl" written={said(i)} />}
                    </span>
                    {s.element && <span className="mantra-stupa__element t-label">{s.element}</span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          {/* The scroll's beats, one for ॐ and one a tier, passing under the held figure */}
          <div className="mantra-stupa__beats" aria-hidden="true">
            {Array.from({ length: steps }, (_, i) => (
              <span key={i} ref={(el) => (beats.current[i] = el)} />
            ))}
          </div>
        </div>
        {bridge && <p className="mantra-stupa__bridge t-body">{bridge}</p>}
      </div>
      {om?.text && <p className="mantra-stupa__om-text t-statement-s">{om.text}</p>}
      {body?.length > 0 && (
        <div className="mantra-stupa__body">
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
