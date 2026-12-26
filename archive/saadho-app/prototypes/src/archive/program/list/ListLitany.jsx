import { useCallback, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useFocusCount } from '../../../lib/hooks.js';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import './list-litany.css';

// Where a verse counts as read: three quarters down the screen, where the eye lands on a
// line that has just come up from below
const READ_LINE = 0.75;

// Verse numbers in Devanagari digits (१ २ ३), as a scripture numbers its shlokas
const devanagari = new Intl.NumberFormat('hi-IN-u-nu-deva');

/**
 * A list as a litany: the experiences are recited, not listed. Each is a centred serif line
 * between hairlines on the sand, closed by its verse number between dandas (॥ ३ ॥), as a
 * shloka is; the first, set larger, leads the six that answer it (Kinfolk's long first
 * line; the rows of Aesop's ingredients). As the reader reaches each verse its rule is drawn
 * out from the axis and its words come up from the soft ink to the full, so the list is
 * read the way it is chanted, one line at a time. Same props as ListPlain; it has no place
 * for tags or emblems.
 */
export function ListLitany({ id, eyebrow, title, intro, items, outro, cta }) {
  const rows = useRef([]);
  const line = useCallback(() => window.innerHeight * READ_LINE, []);
  const read = useFocusCount(rows, line);
  return (
    <Section id={id} surface="sand" className="list-litany">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ol className={cx('list-litany__items', read === items.length && 'is-read')}>
        {items.map((item, i) => (
          <li
            key={i}
            ref={(el) => (rows.current[i] = el)}
            className={cx('list-litany__item', i === 0 && 'list-litany__item--lead', i < read && 'is-read')}
          >
            <p className={cx('list-litany__text', i === 0 ? 't-statement-m' : 't-statement-s')}>{item.text}</p>
            <span className="list-litany__verse t-statement-xs" aria-hidden="true">
              ॥ {devanagari.format(i + 1)} ॥
            </span>
          </li>
        ))}
      </ol>
      {cta && <SectionCta cta={cta} />}
      {outro && <p className="list-litany__outro t-body"><Lines value={outro} /></p>}
    </Section>
  );
}
