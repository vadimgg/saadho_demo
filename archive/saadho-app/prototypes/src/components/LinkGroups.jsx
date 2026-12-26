import { cx } from '../lib/cx.js';
import './link-groups.css';

/**
 * A section's pages in their groups (a NavSection's `groups`): each group's small title
 * (a t-label) above its links. A group without a title is just its links. The links
 * themselves are the parent's to draw, through `children(items, from)`, so the header's
 * rows, the phone menu's lines and the footer's list each keep their own look while the
 * groups behave the same everywhere.
 *
 * groups:     [{ label, items }]
 * from:       the position of the first row, counting on through the groups: each row's --i is
 *             its place in the whole list (for parents that stagger arrivals). A title shares
 *             the --i of the first row under it. Each group carries its own place too (--g),
 *             for parents that pause between groups.
 * children:   (items, from) => the group's links; `from` is the position of its first row
 * className / labelClassName: where the parent places the whole, and its titles
 */
export function LinkGroups({ groups, from = 0, children, className, labelClassName }) {
  let at = from;
  return (
    <div className={cx('link-groups', className)}>
      {groups.map((g, k) => {
        const start = at;
        at += g.items.length;
        return (
          <div key={g.label + g.items[0].href} className="link-groups__group" style={{ '--g': k }}>
            {g.label && (
              <p className={cx('link-groups__label t-label', labelClassName)} style={{ '--i': start }}>
                {g.label}
              </p>
            )}
            {children(g.items, start)}
          </div>
        );
      })}
    </div>
  );
}
