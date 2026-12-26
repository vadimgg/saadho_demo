import { cx } from '../../lib/cx.js';
import './archive-chips.css';

/**
 * Prototype: a row of small pills in the gallery, each a link (href: to see a design in place
 * on its page), a jump within the page (onClick), or a choice (onClick and `current`, pressed
 * when it is the one on show). A pill's `note` says where it is worn, after its name inside the
 * pill; as a `list`, the pills stand one under another, each note beside its pill, for notes
 * longer than a few words (what each choice looks like).
 *
 * items: [{ key, label, note?, href?, onClick?, current? }]
 * label: what the row is, for screen readers
 */
export function ArchiveChips({ items, label, list = false, className }) {
  return (
    <ul className={cx('archive-chips', list && 'archive-chips--list', className)} aria-label={label}>
      {items.map(({ key, label: name, note, href, onClick, current }) => {
        const words = (
          <>
            <span className="archive-chips__name">{name}</span>
            {note && !list && <span className="archive-chips__note">{note}</span>}
          </>
        );
        return (
          <li key={key} className="archive-chips__item">
            {href ? (
              <a className="archive-chips__chip t-meta" href={href}>
                {words}
              </a>
            ) : (
              <button
                type="button"
                className={cx('archive-chips__chip', 't-meta', current && 'is-current')}
                aria-pressed={current === undefined ? undefined : current}
                onClick={onClick}
              >
                {words}
              </button>
            )}
            {note && list && <span className="archive-chips__aside t-body-s">{note}</span>}
          </li>
        );
      })}
    </ul>
  );
}
