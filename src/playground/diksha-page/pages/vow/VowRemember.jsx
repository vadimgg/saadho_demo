import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './vow-remember.css';

/** Each remembrance is a sentence and its meaning: the sentence large in the clay of the declaration, what it means beside it. One can read only the large ones. */
export function VowRemember({ heading, intro, items }) {
  return (
    <Section id="remember" column={false} className="vow-remember">
      <SectionHead id="remember" title={heading} intro={intro} wide />
      <ol className="vow-remember__list">
        {items.map(({ first, rest }) => (
          <li key={first} className="vow-remember__one vow-halves">
            <h3 className="vow-remember__first t-statement-l">{first}</h3>
            <p className="vow-remember__rest t-body">{rest}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
