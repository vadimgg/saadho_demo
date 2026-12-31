import { Fragment, useRef } from 'react';
import { useArrival, useNear } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { nameOf } from './nameOf.js';
import './line-what.css';

/** A line of Hindi that breaks between its phrases, never inside one: after a comma, and before "और" (and). */
function Phrases({ line }) {
  return line.split(/(?<=,) | (?=और )/).map((phrase, i) => (
    <Fragment key={phrase}>
      {i > 0 && ' '}
      <span className="line-what__phrase">{phrase}</span>
    </Fragment>
  ));
}

/**
 * What Diksha is: the disciple's declaration, in the light of a lamp that is lit as one comes to it (as the letters of the other program pages have it,
 * ProseShrine; that one takes no Hindi beside its English). Each line in Hindi, its English under it in the gold.
 */
export function LineWhat({ heading, hindi, lead, vow, by }) {
  const voice = useRef(null);
  const said = useRef(null);
  const { arrived, mark } = useArrival(said, 0.2);
  const isNear = useNear(voice, arrived);
  return (
    <Section id="what" surface="night" column={false} className="line-what">
      <SectionHead id="what" eyebrow={heading} title={<span lang="hi">{hindi}</span>} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="line-what__lead">
        <p className="t-lede t-hindi" lang="hi">{lead.hindi}</p>
        <p className="t-lede">{lead.english}</p>
      </div>
      <figure ref={voice} className={cx('line-what__voice', arrived && 'is-lit', !isNear && 'is-away')} data-arrived={mark}>
        <Lamplight lit={arrived} blend="add" />
        <BurningLamp className="line-what__lamp" name="diya-ink" lit={arrived} />
        <blockquote ref={said} className="line-what__vow">
          {vow.map((line) => (
            <div key={line.english} className="line-what__pair">
              <p className="t-highlight t-hindi" lang="hi"><Phrases line={line.hindi} /></p>
              <p className="line-what__english t-statement-m">{line.english}</p>
            </div>
          ))}
        </blockquote>
        <StrokesAround as="figcaption" className="line-what__name t-author" drawn={arrived}>
          <span>{nameOf(by)}</span>
        </StrokesAround>
      </figure>
    </Section>
  );
}
