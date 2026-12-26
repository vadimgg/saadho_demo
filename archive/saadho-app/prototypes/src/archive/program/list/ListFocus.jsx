import { useId, useRef } from 'react';
import { SECTION_SPLIT } from '../../../lib/breakpoints.js';
import { cx } from '../../../lib/cx.js';
import { useInView, useMediaQuery } from '../../../lib/hooks.js';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { Lines } from '../../../components/program/Lines.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { SectionCta } from '../../../components/program/SectionCta.jsx';
import { useChoice } from './useChoice.js';
import { useRowScroll } from './useRowScroll.js';
import './list-focus.css';

/**
 * A list held one experience at a time, on the night: the chosen one's emblem large in a
 * lamp's light, painted on afresh each time it is chosen, with its name and its sentence under
 * it; beneath them, a row of dots, one for each experience, the chosen one's drawn out in gold,
 * as any carousel's. The reader touches a dot to bring that experience into the light, swipes
 * the light sideways, or, by keyboard, moves along the dots with the arrow keys (a tablist).
 * So the section stays about one phone screen tall, however many there are. The light holds the
 * tallest experience's room, so nothing below it moves as the choice changes.
 * On a laptop (SECTION_SPLIT) the first three stand side by side, and the rest wait along the
 * row, which scrolls sideways and snaps to each; the dots then mark where the row stands, and
 * touching one brings that experience to the start of it, as do the arrows at either end of
 * them. Each experience's sentence is the sans there, as the page's other paragraphs are.
 * An item's Hindi `tag` leads it, over its name.
 * Same props as ListPlain; an item's `name` heads it, and without one its sentence is alone.
 */

// How many experiences stand in the row at once on a laptop
const SHOWN = 3;

export function ListFocus({ id, eyebrow, title, intro, items, outro, cta }) {
  const base = useId();
  const tabs = useRef([]);
  const stage = useRef(null);
  const seen = useInView(stage, 0.5);
  const spread = useMediaQuery(SECTION_SPLIT) && items.length > SHOWN;
  const { current, choose, onTabKey, swipe } = useChoice(items.length, tabs);
  const row = useRowScroll(stage, SHOWN);
  // A row has as many places to stand as there are experiences past the first screenful
  const places = spread ? items.length - SHOWN + 1 : items.length;
  const at = spread ? Math.min(row.first, places - 1) : current;
  const pick = spread ? row.scrollTo : choose;
  const tabId = (i) => `${base}-tab-${i}`;
  const panelId = (i) => `${base}-panel-${i}`;
  const many = items.length > 1;
  // On the night's one-at-a-time stage, the chosen one is lit; in the row, all that have come into it
  const litAt = (i) => (spread ? i < row.reach : i === current);

  return (
    <Section id={id} surface="night" column={false} className="list-focus">
      <SectionHead className="list-focus__head" id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div
        ref={stage}
        className={cx('list-focus__stage', spread && 'list-focus__stage--row')}
        onScroll={spread ? row.onScroll : undefined}
        {...(many && !spread ? swipe : null)}
      >
        {items.map((item, i) => {
          const on = litAt(i);
          return (
            <div
              key={i}
              id={panelId(i)}
              className={cx('list-focus__panel', on && 'is-current')}
              role={many && !spread ? 'tabpanel' : undefined}
              aria-labelledby={many && !spread ? tabId(i) : undefined}
              inert={spread ? undefined : !on}
            >
              {item.emblem && (
                <span className="list-focus__light">
                  <Lamplight lit={seen && on} />
                  <Emblem className="list-focus__emblem" name={item.emblem} drawn={seen && on} />
                </span>
              )}
              {item.tag && <Invocation className="list-focus__tag" text={item.tag} size="m" lang="hi" written={seen && on} />}
              {item.name && <h3 className="list-focus__name t-heading">{item.name}</h3>}
              <p className={cx('list-focus__text', spread ? 't-body' : 't-statement-m')}>{item.text}</p>
            </div>
          );
        })}
      </div>
      {many && (
        <div className="list-focus__controls">
          {spread && (
            <button
              type="button"
              className="list-focus__arrow list-focus__arrow--prev"
              aria-label={items[at - 1]?.name ?? items[at - 1]?.text}
              disabled={at === 0}
              onClick={() => pick(at - 1)}
            >
              <ArrowIcon />
            </button>
          )}
          <div className="list-focus__dots" role={spread ? undefined : 'tablist'} aria-label={title} onKeyDown={spread ? undefined : onTabKey}>
            {items.slice(0, places).map((item, i) => (
              <button
                key={i}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role={spread ? undefined : 'tab'}
                id={tabId(i)}
                className={cx('list-focus__dot', i === at && 'is-current')}
                aria-selected={spread ? undefined : i === at}
                aria-current={spread && i === at ? 'true' : undefined}
                aria-controls={spread ? undefined : panelId(i)}
                aria-label={item.name ?? item.text}
                tabIndex={spread || i === at ? 0 : -1}
                onClick={() => pick(i)}
              />
            ))}
          </div>
          {spread && (
            <button
              type="button"
              className="list-focus__arrow"
              aria-label={items[at + SHOWN]?.name ?? items[at + SHOWN]?.text}
              disabled={at >= places - 1}
              onClick={() => pick(at + 1)}
            >
              <ArrowIcon />
            </button>
          )}
        </div>
      )}
      {outro && <p className="list-focus__outro t-lede"><Lines value={outro} /></p>}
      {cta && <SectionCta cta={cta} />}
    </Section>
  );
}
