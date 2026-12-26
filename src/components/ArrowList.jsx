import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { LinkGroups } from './LinkGroups.jsx';
import { LinkName } from './LinkName.jsx';
import './arrow-list.css';

// A row's voice at each size: the light serif, a step smaller in the small card
const ROW_TYPE = { md: 't-statement-s', sm: 't-statement-xs' };

/** The rows themselves; `from` is the position of the first, for the arrival stagger. */
function Rows({ items, from, type, current, onNavigate }) {
  return (
    <ul>
      {items.map((l, i) => {
        const here = l.href === current;
        return (
          <li key={l.href + l.label} style={{ '--i': from + i }}>
            <a className={type} href={l.href} aria-current={here ? 'page' : undefined} onClick={onNavigate}>
              {here && <Ornament name="dot" className="arrow-list__here" />}
              <span>
                <LinkName link={l} />
              </span>
              <ArrowIcon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Rows of pages in the light serif voice (ROW_TYPE, arrow-list.css). Hovering a row, the others
 * step back; yours leans in and turns clay as a small brush arrow is drawn on beside it.
 *
 * items:    [{ label, href, note? }] (a note follows the name: LinkName)
 * groups:   [{ label, items }] instead of items: each group's title over its rows
 *           (LinkGroups), the rows counting on through them
 * size:     'md' (the header's section panels) | 'sm' (the small account card)
 * divided:  hairlines between rows, like the lists on the page (a parent can draw them in)
 * labelClassName: where the parent places the groups' titles
 * current:  the address of the page you're on: its row is in clay, a brush dot beside it
 * onNavigate: called when a row is followed (to close whatever holds the list)
 * Each row carries --i (its position), for parents that stagger the rows' arrival.
 */
export function ArrowList({ items, groups, size = 'md', divided = false, className, labelClassName, current, onNavigate }) {
  const cls = cx('arrow-list', `arrow-list--${size}`, divided && 'arrow-list--divided', className);
  const type = ROW_TYPE[size];
  if (!groups) {
    return (
      <div className={cls}>
        <Rows items={items} from={0} type={type} current={current} onNavigate={onNavigate} />
      </div>
    );
  }
  return (
    <LinkGroups groups={groups} className={cls} labelClassName={labelClassName}>
      {(rows, from) => <Rows items={rows} from={from} type={type} current={current} onNavigate={onNavigate} />}
    </LinkGroups>
  );
}
