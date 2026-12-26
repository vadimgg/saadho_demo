import { useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { prefersReducedMotion } from '../../../lib/motion.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead, headingId } from '../../../components/program/SectionHead.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { useDeck } from '../../../components/program/useDeck.js';
import { MantraTerms } from '../../../components/program/mantra/MantraTerms.jsx';
import { TattvaForm } from './TattvaForm.jsx';
import './mantra-swatches.css';

// A chip's number, as a swatch book numbers its colours: 01, 02…
const numbered = (i) => String(i + 1).padStart(2, '0');

/**
 * The mantra as a book of swatches: each syllable a chip of its element's colour, as a
 * colour house shows its range (a swatch book's chips, a perfumer's row of bottles), with
 * the element's form (TattvaForm) drawn large on the colour and the syllable written in
 * cream inside it; under the colour, a strip of paper names it: the sound, the element and
 * its number. ॐ is the first chip, the pale gold in the lamp's light, as it is said first.
 * Earth's ochre, water's moss, fire's clay, air's smoke and space's night: the five read at
 * a glance as one range, before a word is read.
 *
 * On a phone the chips lie in a row that runs past the screen's edge and snaps, the next one
 * peeking, so the mantra is leafed through with the thumb, one syllable to a swipe (the
 * row is a scroller of its own and never takes over the page's scroll); under it the mantra
 * itself is the pager, each sound a button that brings its chip, a brush dab under those in
 * view. On a laptop every chip shows at once and the pager steps aside. The whole section
 * is about one phone screen tall. Each chip's form is drawn and its syllable written as it
 * comes into view. The bridge, what Om is and the paragraphs follow.
 *
 * Same props as MantraPlain; a syllable's `form` is drawn when it names one of the five.
 */
export function MantraSwatches({ id, eyebrow, title, terms, intro, syllables, bridge, om, body }) {
  const rail = useRef(null);
  const chips = useRef([]);
  const lead = om ? 1 : 0;
  const count = syllables.length + lead;
  const { shown, atStart, atEnd } = useDeck(rail, chips, count);
  const arrived = useInView(rail, 0.3);
  const chip = (i) => (el) => (chips.current[i] = el);
  // The chips seen so far, once the row has arrived: a chip's drawing, once made, stays, as
  // an emblem's does
  const [seen, setSeen] = useState(() => new Set());
  useEffect(() => {
    if (!arrived) return;
    setSeen((before) => {
      const fresh = shown.flatMap((on, i) => (on && !before.has(i) ? [i] : []));
      return fresh.length ? new Set([...before, ...fresh]) : before;
    });
  }, [arrived, shown]);
  const drawn = (i) => seen.has(i);

  // Bring chip i to the row's start (the snap settles it)
  const bring = (i) => {
    const [first] = chips.current;
    const to = chips.current[i];
    if (!first || !to) return;
    rail.current.scrollTo({ left: to.offsetLeft - first.offsetLeft, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const names = [...(om ? [om.sound] : []), ...syllables.map((s) => s.sound)];

  return (
    <Section id={id} column={false} className="mantra-swatches">
      <SectionHead
        className="mantra-swatches__head"
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-swatches__terms" terms={terms} />}
      />
      <div className="mantra-swatches__book">
        <ol
          ref={rail}
          className={cx('mantra-swatches__rail', arrived && 'is-in')}
          style={{ '--count': count }}
          tabIndex={0}
          aria-labelledby={headingId(id)}
        >
          {om && (
            <li ref={chip(0)} className="mantra-swatches__chip mantra-swatches__chip--om" style={{ '--i': 0 }}>
              <span className="mantra-swatches__field">
                <Lamplight className="mantra-swatches__light" lit={drawn(0)} blend="gild" />
                {om.script && <Invocation className="mantra-swatches__script" text={om.script} size="xxl" written={drawn(0)} />}
              </span>
              <span className="mantra-swatches__name">
                <span className="mantra-swatches__sound t-statement-s">{om.sound}</span>
              </span>
            </li>
          )}
          {syllables.map((s, i) => {
            const at = i + lead;
            return (
              <li key={i} ref={chip(at)} className="mantra-swatches__chip" data-tattva={s.form} style={{ '--i': at }}>
                <span className="mantra-swatches__field">
                  <TattvaForm className="mantra-swatches__form" name={s.form} drawn={drawn(at)} />
                  {s.script && <Invocation className="mantra-swatches__script" text={s.script} size="xxl" written={drawn(at)} />}
                </span>
                <span className="mantra-swatches__name">
                  <span className="mantra-swatches__sound t-statement-s">{s.sound}</span>
                  {s.element && <span className="mantra-swatches__element t-label">{s.element}</span>}
                  <span className="mantra-swatches__number t-meta" aria-hidden="true">
                    {numbered(i)}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        {!(atStart && atEnd) && (
          <div className="mantra-swatches__pager">
            {names.map((name, i) => (
              <button
                key={i}
                type="button"
                className={cx('mantra-swatches__page t-meta', shown[i] && 'is-shown')}
                onClick={() => bring(i)}
              >
                {name}
                <Ornament className="mantra-swatches__dab" name="dot" />
              </button>
            ))}
          </div>
        )}
      </div>
      {bridge && <p className="mantra-swatches__bridge t-body">{bridge}</p>}
      {om?.text && <p className="mantra-swatches__om-text t-statement-s">{om.text}</p>}
      {body?.length > 0 && (
        <div className="mantra-swatches__body">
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
