import { cx } from '#lib/cx.js';
import { ArrowList } from '#components/ArrowList.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useTrayPlace } from './useTrayPlace.js';
import './tab-tray.css';

/** The card's paper, its section's name, and its lines (the section's name, the groups' titles,
 *  the pages, the helpful line), for a design whose hook measures or moves them (trays/useTrayFan,
 *  trays/useTrayMala) */
export const TRAY_PAPER = '.tab-tray__paper';
export const TRAY_HEAD = '.tab-tray__head';
export const TRAY_LINES = '.tab-tray__head, .tab-tray__label, .tab-tray__links li, .tab-tray__more';

/**
 * A bar shortcut's section, opened above the bar: its pages on the sheet's paper (the header's
 * drop cards), in the light serif rows of the header's panels (ArrowList), in their groups.
 * Over them, the section's name leads to its own page; under them, its helpful line, if it
 * has one. The same NavSection the header's panel and the menu's level show.
 *
 * This is what every design of the card shares (trays/trays.js): its content and its place
 * over its tab, within the screen (useTrayPlace). How it appears, moves and leaves is the
 * design's own (trays/, by the tab-tray--<design> class), which may add layers of its own.
 *
 * design:  the design drawing it (its class: tab-tray--<design>)
 * section: a NavSection with pages; open: the card on show (useTabTray), out of reach otherwise.
 * current: the address of the page you're on: its row is marked (ArrowList), as in the header.
 * ref / tabRef: the card itself, and the tab it opens from. onNavigate: a page was chosen.
 * icon:    the tab's drawing, set before the section's name (a design that heads it so)
 * aside:   something at the end of the name's line (a design's own way to close it)
 * layers:  a design's own decorative layers, before the paper
 * list:    a design's own drawing of the pages, ({ groups, items, current, onNavigate }) => node,
 *          in place of the rows (ArrowList); it keeps their places (--i, --g) and marks the
 *          page you're on with aria-current
 * Every line carries its place for arrivals: --i (the rows', from ArrowList; the name -1, the
 * drawing -2, the helpful line after the rows) and --g (its group's, from LinkGroups); the card
 * carries --n (how many pages) and --groups.
 */
export function TabTray({ ref, id, design, section, current, open, tabRef, icon, aside, layers, list, onNavigate }) {
  useTrayPlace(ref, tabRef);
  const { label, href, items, groups, footer } = section;
  return (
    <div
      ref={ref}
      id={id}
      className={cx('tab-tray', `tab-tray--${design}`, open && 'is-open')}
      inert={!open}
      style={{ '--n': items.length, '--groups': groups.length }}
    >
      {layers}
      <div className="tab-tray__paper">
        <div className="tab-tray__top">
          {icon && (
            <span className="tab-tray__icon" style={{ '--i': -2 }}>
              {icon}
            </span>
          )}
          <a className="tab-tray__head" href={href} onClick={onNavigate} style={{ '--i': -1 }}>
            <span className="t-label">{label}</span>
            <ArrowIcon className="icon-arrow--sm" />
          </a>
          {aside}
        </div>
        {list ? (
          list({ groups, items, current, onNavigate })
        ) : (
          <ArrowList
            groups={groups}
            current={current}
            size="sm"
            className="tab-tray__links"
            labelClassName="tab-tray__label"
            onNavigate={onNavigate}
          />
        )}
        {footer && (
          <MoreLink
            hint={footer.hint}
            label={footer.label}
            href={footer.href}
            onClick={onNavigate}
            className="tab-tray__more"
            style={{ '--i': items.length, '--g': groups.length }}
          />
        )}
      </div>
    </div>
  );
}
