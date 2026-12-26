import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { focusVars } from '#sections/parts/focusVars.js';
import { LampVoice } from './LampVoice.jsx';
import './prose-shrine.css';

/**
 * Prose as a letter read in a shrine at night: everything on one centred axis, our words, then the
 * passage's painting (its `backdrop`) set into the night, then Gurudev's words. The painting's
 * subject (its centre, or its `focus`) glows faintly there, and his words are read beneath it, under
 * the diya (LampVoice), whose own light is turned down so the painting stays the one glow. It
 * comes up as it arrives (once, on the way down: passed unseen, it is simply there, useArrival)
 * and dissolves into the night at its edges, under the words around it. Without a backdrop it is
 * the letter alone. `wide`: our words run on his wider measure.
 */
export function ProseShrine({ id, eyebrow, title, titleEm, titleSize, body, wide, quote, emblem, backdrop }) {
  return (
    <Section
      id={id}
      surface="night"
      column={false}
      className={cx('prose-shrine', wide && 'prose-shrine--wide', backdrop && 'prose-shrine--painted')}
      style={backdrop?.night && { '--night-painted': backdrop.night }}
    >
      <SectionHead
        className="prose-shrine__head"
        id={id}
        eyebrow={eyebrow}
        title={title}
        titleEm={titleEm}
        titleSize={titleSize}
        align="center"
        mark={<Ornament className="prose-shrine__rule" name="rule-m" />}
      />
      {body.length > 0 && (
        <div className="prose-shrine__body">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
      {backdrop && <Painting backdrop={backdrop} />}
      {quote && <LampVoice className="prose-shrine__voice" quote={quote} emblem={emblem} />}
    </Section>
  );
}

function Painting({ backdrop }) {
  const ref = useRef(null);
  const { arrived, still } = useArrival(ref, 0.4);
  return (
    <div
      ref={ref}
      className={cx('prose-shrine__painting', arrived && 'is-lit')}
      aria-hidden="true"
      data-arrived={still ? 'still' : undefined}
      style={focusVars(backdrop)}
    >
      <img className="prose-shrine__image" src={backdrop.src} alt="" decoding="async" />
    </div>
  );
}

export default island(ProseShrine);
