import { useRef } from 'react';
import { useInView, useReveal } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import './list-cards.css';

/**
 * A list as cards, laid on the sand: each experience a small card of paper with its emblem
 * on a wash of gold, its word in Devanagari and its sentence, so the list is seen at a glance
 * before it is read. The first experience leads (ListLitany's long first line): a card of the
 * night across the whole row, its emblem lit in a lamp's light and its word in gold. The others
 * follow two to a row on a phone, three on a laptop (a container query, so it follows the room
 * the section has), one under another on the narrowest; a row that is not full is centred.
 * Each card rises in as it comes up, the cards of a row one after another, then its emblem is
 * painted on and its word written. Under the cards, the list's emblem only faintly drawn, for
 * what the practice does beyond what can be noticed, then the closing words and the call.
 * Nothing scrolls sideways. Same props as ListPlain: a card without an emblem or a tag is
 * the rest of it alone.
 */
export function ListCards({ id, eyebrow, title, intro, items, outro, cta, emblem }) {
  const cards = useReveal();
  const lead = useRef(null);
  const lit = useInView(lead, 0.5);
  const [first, ...rest] = items;

  return (
    <Section id={id} surface="sand" column={false} className="list-cards">
      <SectionHead className="list-cards__head" id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ul ref={cards} className="list-cards__grid">
        {first && (
          <li ref={lead} className="list-cards__card list-cards__card--lead reveal">
            {first.emblem && (
              <span className="list-cards__lamp">
                <Lamplight lit={lit} />
                <Emblem className="list-cards__emblem" name={first.emblem} />
              </span>
            )}
            {first.tag && <Invocation className="list-cards__tag" text={first.tag} size="l" lang="hi" />}
            <p className="list-cards__text t-statement-m">{first.text}</p>
          </li>
        )}
        {rest.map((item, i) => (
          <li key={i} className="list-cards__card reveal" style={{ '--i': i }}>
            {item.emblem && (
              <span className="list-cards__wash">
                <Emblem className="list-cards__emblem" name={item.emblem} />
              </span>
            )}
            {item.tag && <Invocation className="list-cards__tag" text={item.tag} lang="hi" />}
            <p className="list-cards__text t-statement-xs">{item.text}</p>
          </li>
        ))}
      </ul>
      {(emblem || outro || cta) && (
        <div className="list-cards__close">
          {emblem && <Emblem className="list-cards__beyond" name={emblem} drawn={false} ghost />}
          {cta && <SectionCta cta={cta} />}
          {outro && <p className="list-cards__outro t-body"><Lines value={outro} /></p>}
        </div>
      )}
    </Section>
  );
}
