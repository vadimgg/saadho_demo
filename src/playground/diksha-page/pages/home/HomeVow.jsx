import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useNear } from '#lib/hooks.js';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/Prose/lamp-voice.css';
import { HindiName } from './HindiName.jsx';
import './home-vow.css';

/** A line of Hindi in its phrases, so that it breaks between two of them and never inside one. */
const phrasesOf = (hindi) => hindi.split(/(?<=,)\s|\s(?=और अंतर्मुखी)/);

function Hindi({ children, className }) {
  return (
    <p lang="hi" className={className}>
      {phrasesOf(children).flatMap((phrase, i) => [i > 0 && ' ', <span key={i} className="home-vow__phrase">{phrase}</span>])}
    </p>
  );
}

/**
 * The question by night, and between it and the declaration a lamp, which is lit as one comes to it: the declaration waits in the dusk until the light
 * has spread to it. The lamp and its light are the program pages' (LampVoice, whose sheet this wears); its words are in two languages, so it says them itself.
 */
export function HomeVow({ id, heading, hindi, lead, vow, by }) {
  const voice = useRef(null);
  const words = useRef(null);
  const { arrived, mark } = useArrival(words, 0.2);
  const isNear = useNear(voice, arrived);
  return (
    <Section id={id} surface="night" column={false} className="home-vow">
      <SectionHead id={id} eyebrow={<HindiName>{hindi}</HindiName>} title={heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="home-vow__lead">
        <Hindi className="home-vow__hindi t-statement-m">{lead.hindi}</Hindi>
        <p className="t-body">{lead.english}</p>
      </div>
      <div ref={voice} className={cx('lamp-voice lamp-voice--burns home-vow__voice', arrived && 'is-lit', !isNear && 'is-away')} data-arrived={mark}>
        <Lamplight lit={arrived} blend="add" />
        <BurningLamp className="lamp-voice__diya" name="diya-ink" lit={arrived} />
        <div ref={words} className="lamp-voice__words home-vow__words">
          {vow.map((line) => (
            <div key={line.english} className="home-vow__pair">
              <Hindi className="home-vow__hindi t-statement-l">{line.hindi}</Hindi>
              <p className="home-vow__english t-highlight">{line.english}</p>
            </div>
          ))}
          <p className="home-vow__by t-author">{by}</p>
        </div>
      </div>
    </Section>
  );
}
