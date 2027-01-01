import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { DkKnow } from './DkKnow.jsx';
import './dk-prayer.css';

/**
 * "From Prayer to Diksha": what happens after the request, in three.
 *
 * words:    words.prayer
 * form:     'line': the site's ProcessLine, three columns on one stroke (on sand, as ProcessLine always is);
 *           'beside': the heading at the left, the three under one another at the right, on `surface`
 *           'row': the title small and centred, the three beside one another, as DkKnow's 'row' is
 * surface:  'paper' (default), 'sand', 'night': the ground of 'beside' and 'row'
 * drawings: the marks of 'line' (DkPath's)
 */
export function DkPrayer({ words, form = 'line', surface = 'paper', drawings }) {
  const { heading, items } = words;
  if (form === 'row') return <DkKnow id="prayer" words={words} form="row" surface={surface} isQuiet />;
  if (form === 'beside') {
    return (
      <Section id="prayer" surface={surface} column={false} className="dk-prayer">
        <div className="dk-prayer__sides">
          <SectionHead id="prayer" title={heading} className="dk-prayer__head" />
          <ol className="dk-prayer__list">
            {items.map(({ title, text }) => (
              <li key={title} className="dk-prayer__item">
                <h3 className="section-item__name t-heading">{title}</h3>
                <p className="section-item__words t-body">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>
    );
  }
  return <ProcessLine id="prayer" title={heading} steps={items} drawings={drawings} />;
}
