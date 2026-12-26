import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead, headingId } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { useDeck } from '../../../components/program/useDeck.js';
import './list-deck.css';

/**
 * A list as a deck: one experience to a sheet of paper, the sheets laid side by side on the
 * sand, and the reader leafs through them (a calm product gallery; Stitch's swipe rows, made
 * still). Each sheet holds its emblem, painted on as the sheet comes into view, its word in
 * Devanagari, written on after it, and its sentence. The next sheet's edge shows at the side,
 * so it is plain there is more. The closing words and the call are the last leaf: not a
 * sheet, the page itself, turning to the reader. Under the row, a dab of the brush for each
 * leaf, lit while it is in view, between two arrows for a mouse.
 *
 * The row is a scroller of its own: touch, a trackpad, or the arrow keys once it has focus
 * leaf through it, and the page's scroll is never taken over. On a laptop three sheets show
 * at once. The whole section is about one phone screen tall. Same props as ListPlain.
 */
export function ListDeck({ id, eyebrow, title, intro, items, outro, cta }) {
  const row = useRef(null);
  const sheets = useRef([]);
  const close = Boolean(outro || cta);
  const count = items.length + (close ? 1 : 0);
  const { shown, atStart, atEnd, step } = useDeck(row, sheets, count);
  const leaf = (i) => (el) => (sheets.current[i] = el);

  return (
    <Section id={id} surface="sand" column={false} className="list-deck">
      <SectionHead className="list-deck__head" id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ol ref={row} className="list-deck__row" tabIndex={0} aria-labelledby={headingId(id)}>
        {items.map((item, i) => (
          <li key={i} ref={leaf(i)} className="list-deck__sheet">
            {item.emblem && <Emblem className="list-deck__emblem" name={item.emblem} />}
            {item.tag && <Invocation className="list-deck__tag" text={item.tag} lang="hi" />}
            <p className="list-deck__text t-statement-s">{item.text}</p>
          </li>
        ))}
        {close && (
          <li ref={leaf(items.length)} className="list-deck__close">
            {cta && <SectionCta cta={cta} />}
            {outro && <p className="list-deck__outro t-body-s"><Lines value={outro} /></p>}
          </li>
        )}
      </ol>
      {!(atStart && atEnd) && (
        <div className="list-deck__controls">
          <button type="button" className="list-deck__step list-deck__step--back" onClick={() => step(-1)} disabled={atStart} aria-label="Previous">
            <ArrowIcon />
          </button>
          <span className="list-deck__marks" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <Ornament key={i} className={cx('list-deck__mark', shown[i] && 'is-shown')} name="dot" />
            ))}
          </span>
          <button type="button" className="list-deck__step" onClick={() => step(1)} disabled={atEnd} aria-label="Next">
            <ArrowIcon />
          </button>
        </div>
      )}
    </Section>
  );
}
