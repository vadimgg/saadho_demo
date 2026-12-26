import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { useIndexFocus } from './useIndexFocus.js';
import { useWordFit } from './useWordFit.js';
import './list-index.css';

// An index's numbers: two figures at least (01, 02 … 12), as a lookbook counts its looks
const numeral = (i) => String(i + 1).padStart(2, '0');

/**
 * A list as an editorial index on a saffron field: the section is one flat field of the soft
 * ochre from edge to edge, a chapter of its own colour, and everything on it stands to the
 * left. The list's emblem is painted on over the head; each experience is a row of the index,
 * a large light numeral in clay hanging in the margin with the row's emblem under it, painted
 * on as the row arrives, and the sentence in the serif beside them, fine rules between rows.
 * Behind the rows stands the word of the row being read, in Devanagari, as wide as the screen
 * and faint, held in the middle of the screen while the rows pass over it; as each row comes
 * up to the middle the word gives way to the next row's, and that row's numeral and emblem
 * come up to their full colour while the others rest softer. On a laptop the page opens into
 * a spread: the head and the word on the left, held there, the rows on the right. (The
 * Sadhguru app's flat colour chapters, made earthy; a lookbook's numbered index and the
 * captions that stay while the pages pass; a game's HUD, which keeps where you are in view.)
 * A row without a word lets the word behind fade away. Same props as ListPlain.
 */
export function ListIndex({ id, eyebrow, title, intro, items, outro, cta, emblem }) {
  const rows = useRef([]);
  const words = useRef(null);
  const current = useIndexFocus(rows);
  const tags = items.map((item) => item.tag);
  useWordFit(words, tags.join(' '));
  return (
    <Section id={id} column={false} className="list-index">
      <div className="list-index__spread">
        <div className="list-index__lead">
          {emblem && <Emblem className="list-index__emblem" name={emblem} />}
          <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} />
        </div>
        <div className="list-index__stage" aria-hidden="true">
          {tags.some(Boolean) && (
            <div ref={words} className="list-index__words">
              {items.map(
                (item, i) =>
                  item.tag && (
                    <span key={i} className={cx('list-index__word', i === current && 'is-shown')} lang="hi">
                      {item.tag}
                    </span>
                  ),
              )}
            </div>
          )}
          <p className={cx('list-index__count t-label', current >= 0 && 'is-shown')}>
            <span key={current} className="list-index__at arrive">
              {numeral(Math.max(current, 0))}
            </span>
            {' / '}
            {numeral(items.length - 1)}
          </p>
        </div>
        <ol className="list-index__items">
          {items.map((item, i) => (
            <li
              key={i}
              ref={(el) => (rows.current[i] = el)}
              className={cx('list-index__item', i === current && 'is-current')}
            >
              <span className="list-index__numeral t-title" aria-hidden="true">
                {numeral(i)}
              </span>
              {item.emblem && <Emblem className="list-index__mark" name={item.emblem} />}
              <p className="list-index__text t-statement-m">{item.text}</p>
            </li>
          ))}
        </ol>
        {(outro || cta) && (
          <div className="list-index__close">
            {cta && <SectionCta className="list-index__cta" cta={cta} />}
            {outro && <p className="list-index__outro t-body"><Lines value={outro} /></p>}
          </div>
        )}
      </div>
    </Section>
  );
}
