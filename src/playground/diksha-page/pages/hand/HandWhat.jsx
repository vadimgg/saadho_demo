import { Fragment, useRef } from 'react';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { useArrival, useNear } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { unsigned } from './unsigned.js';
import './hand-what.css';

/** A line of Hindi by its phrases: it breaks between them (after a comma, after "and"), never inside one. */
const phrases = (hindi) => hindi.split(/(?<=,|और)\s+/);

/**
 * What Diksha is: the program pages' letter in a shrine at night (ProseShrine), in two languages. The head and the line before the vow; then a lamp is lit, and
 * in its light the vow, each part of it in Hindi and in English, facing each other across the lamp's axis; on a phone the one under the other.
 */
export function HandWhat({ words }) {
  const vow = useRef(null);
  const { arrived, mark } = useArrival(vow, 0.2);
  const isNear = useNear(vow, arrived);
  return (
    <Section id="what" surface="night" column={false} className="hand-what">
      <SectionHead id="what" eyebrow={words.heading} title={<span className="hand-what__title" lang="hi">{words.hindi}</span>} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="hand-what__lead">
        <p className="t-body t-hindi" lang="hi">{words.lead.hindi}</p>
        <p className="t-body">{words.lead.english}</p>
      </div>
      <figure ref={vow} className={cx('hand-what__vow', arrived && 'is-lit', !isNear && 'is-away')} data-arrived={mark}>
        <Lamplight lit={arrived} />
        <BurningLamp className="hand-what__lamp" name="diya-ink" lit={arrived} />
        <blockquote className="hand-what__words">
          {words.vow.map(({ hindi, english }) => (
            <div key={english} className="hand-what__pair">
              <p className="hand-what__hindi t-statement-m" lang="hi">
                {phrases(hindi).map((phrase, i) => (
                  <Fragment key={phrase}>
                    {i > 0 && ' '}
                    <span className="hand-what__phrase">{phrase}</span>
                  </Fragment>
                ))}
              </p>
              <p className="hand-what__english t-statement-m">{english}</p>
            </div>
          ))}
        </blockquote>
        <StrokesAround as="figcaption" className="hand-what__by t-author" drawn={arrived}>{unsigned(words.by)}</StrokesAround>
      </figure>
    </Section>
  );
}
