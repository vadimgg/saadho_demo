import { useId, useRef } from 'react';
import { cx } from '../lib/cx.js';
import './tabs.css';

/**
 * A choice between a few short options, each showing its own panel: the options as words in
 * one calm segmented row, the current one held in clay. Only the chosen panel is drawn, so
 * the parent passes it as children. With a single option there is nothing to choose: the
 * panel alone is drawn, without the row.
 *
 * items:     [{ id, label }], two to four (they share the row equally, and wrap their words
 *            when it is narrow)
 * value:     the id of the option on show; onChange(id) asks for another (the parent holds it)
 * label:     what the choice is, for screen readers ('Batches')
 * Colours come from the section around it (--section-*), or the page's own; a surface tunes
 * them with --tabs-* (tabs.css).
 *
 * Keyboard: the row is one stop; the arrow keys move between the options (and choose them),
 * Home and End go to the first and last; Tab then goes on to the panel.
 */
export function Tabs({ items, value, onChange, label, className, children }) {
  const base = useId();
  const tabs = useRef([]);
  if (items.length < 2) return children;
  const at = Math.max(0, items.findIndex((it) => it.id === value));
  const tabId = (i) => `${base}-tab-${i}`;
  const panelId = `${base}-panel`;

  const onKeyDown = (e) => {
    const last = items.length - 1;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = to > last ? 0 : to < 0 ? last : to;
    onChange(items[i].id);
    tabs.current[i]?.focus();
  };

  return (
    <div className={cx('tabs', className)}>
      <div className="tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={tabId(i)}
            className="tabs__tab t-label"
            aria-selected={i === at}
            aria-controls={panelId}
            tabIndex={i === at ? 0 : -1}
            onClick={() => onChange(it.id)}
          >
            {it.label}
          </button>
        ))}
      </div>
      <div className="tabs__panel" role="tabpanel" id={panelId} aria-labelledby={tabId(at)} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
