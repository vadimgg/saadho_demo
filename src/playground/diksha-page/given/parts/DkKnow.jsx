import { cx } from '#lib/cx.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import './dk-know.css';

/**
 * "Important to Know": the three facts of the first screen with their sentences, and the link to the Mahashivratri page.
 *
 * words:   words.know
 * form:    'row' (default): the title centred, the three in a row, the link under them, on `surface`
 *          'columns': the title and the link at the left, the three under one another at the right, as DkPrayer's 'beside' is; on `surface`,
 *                     or, with `sheet`, on a soft sheet laid on it (as the Welcome's, DkWelcome 'sheet')
 *          'night': in the page's night, with no look of a section of its own: the title at the left, a hairline under it, the three as columns beside one another,
 *                   left-aligned, their names in gold, the link under them: the facts at the foot of the first screen, now with their sentences
 * surface: 'night' (default of 'row' and 'night'), 'sand' or 'paper' (default of 'columns'): the ground it stands on
 * top:     'row' only: 'half' (default) the room above it is half a section's; 'full' a section's, for a row that comes straight after a photograph that ends in a straight edge
 * sheet:   'columns' only: the sheet (best on 'sand')
 * 'row' also says what happens after the request (DkPrayer 'row'): `id` is its own then, the names are in the ink (`isQuiet`), and there is no `link`
 */
export function DkKnow({ words, form = 'row', surface, sheet = false, top = 'half', id = 'know', isQuiet = false }) {
  const { heading, items, link } = words;
  if (form === 'columns') {
    const facts = (
      <div className="dk-know__sides">
        <div className="dk-know__head">
          <SectionHead id="know" title={heading} />
          <MoreLink className="dk-know__more--columns" label={link.label} href={link.href} />
        </div>
        <ul className="dk-know__list">
          {items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="section-item__name t-heading">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    );
    return (
      <Section id="know" surface={surface ?? 'paper'} column={false} className="dk-know dk-know--columns">
        {sheet ? <div className="dk-know__sheet">{facts}</div> : facts}
      </Section>
    );
  }
  if (form === 'night') {
    return (
      <Section id="know" surface="night" column={false} className="dk-know dk-know--night">
        <SectionHead id="know" title={heading} titleSize="small" />
        <ul className="dk-know__facts dk-know__facts--start">
          {items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="dk-know__name section-item__name t-heading">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
            </li>
          ))}
        </ul>
        <p className="dk-know__more dk-know__more--start">
          <MoreLink label={link.label} href={link.href} />
        </p>
      </Section>
    );
  }
  return (
    <Section id={id} surface={surface ?? 'night'} column={false} className={cx('dk-know dk-know--row', top === 'full' && 'dk-know--top-full', isQuiet && 'dk-know--quiet')}>
      <SectionHead id={id} title={heading} titleSize="small" align="center" />
      <ul className="dk-know__facts">
        {items.map(({ title, text }) => (
          <li key={title}>
            <h3 className="dk-know__name section-item__name t-heading">{title}</h3>
            <p className="section-item__words t-body">{text}</p>
          </li>
        ))}
      </ul>
      {link && (
        <p className="dk-know__more">
          <MoreLink label={link.label} href={link.href} />
        </p>
      )}
    </Section>
  );
}
