import { useRef } from 'react';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import './list-words.css';

/**
 * A list as words, on the night surface (the Great Night the sadhana leads to, and a dark
 * turn after the paper and clay of the invitation). Each experience is led by its own word
 * in Devanagari, in the gold of a lamp, written on by hand as it comes into view, with its
 * name in the page's language small beneath it; its sentence follows in the cream serif, all on one centred axis. Under the title, the list's emblem is
 * painted on, and the two strokes of the brush either side of it are drawn out from it;
 * between the experiences, a dab of the brush marks the breath. Stitch's icon, title and Hindi tag rows, with the icon, the card and the
 * pill taken away. Same props as ListPlain: an item without a tag is its sentence alone.
 */
export function ListWords({ id, eyebrow, title, intro, items, outro, cta, emblem }) {
  const ref = useRef(null);
  const shown = useInView(ref, 0.6);
  const mark = (
    <div ref={ref} className="list-words__divider" aria-hidden="true">
      <Ornament className="list-words__rule" name="rule-left" drawn={shown} />
      {emblem && <Emblem className="list-words__emblem" name={emblem} drawn={shown} />}
      <Ornament className="list-words__rule" name="rule-right" drawn={shown} />
    </div>
  );
  return (
    <Section id={id} surface="night" className="list-words">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" mark={mark} />
      <ul className="list-words__items">
        {items.map((item, i) => (
          <li key={i} className="list-words__item">
            {i > 0 && <Ornament className="list-words__dot" name="dot" />}
            {item.tag && <Invocation className="list-words__tag" text={item.tag} size="l" lang="hi" />}
            {item.name && <p className="list-words__name t-label">{item.name}</p>}
            <p className="list-words__text t-statement-s">{item.text}</p>
          </li>
        ))}
      </ul>
      {cta && <SectionCta cta={cta} />}
      {outro && <p className="list-words__outro t-body"><Lines value={outro} /></p>}
    </Section>
  );
}
