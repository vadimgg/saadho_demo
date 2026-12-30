import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useOpens } from '#lib/hooks.js';
import './filter-dropdown.css';

/**
 * One dropdown: a button that says what is chosen (or, with nothing chosen, what it is) and a sheet of paper under
 * it with the choices, the first of which takes the choice off. The keyboard: arrows, Home, End, a letter, Enter or
 * Space to choose, Esc to close (and back to the button). It is a listbox, read as such.
 * options: [{ value, label, lang, disabled, group }] (a `group` is a heading, said once over the choices that have it);  onChange(value), '' for the first;  plain: no first line (pressing the chosen one takes it off)
 */
export function FilterDropdown({ label, value, options, onChange, disabled = false, plain = false, className }) {
  const id = useId();
  const { whole, button, isOpen, turn, close } = useOpens();
  const sheet = useRef(null);
  // plain: only the choices; what is chosen is taken off by pressing it again
  const all = plain ? options : [{ value: '', label }, ...options];
  const chosen = all.find((option) => option.value === value) ?? { value: '', label };
  const [active, setActive] = useState(0);
  // Where the sheet keeps clear of the page's edge: it is as wide as its choices and opens to the other side where it would pass it
  const [toEnd, setToEnd] = useState(false);

  useLayoutEffect(() => {
    if (!isOpen) return;
    setActive(Math.max(0, all.findIndex((option) => option.value === value)));
    // Measured from the field, so that where it was open before makes no difference
    const field = whole.current.getBoundingClientRect();
    const width = sheet.current.offsetWidth;
    const edge = document.documentElement.clientWidth - 12;
    setToEnd(field.left - 12 + width > edge && field.right + 12 - width > 12);
  }, [isOpen]);

  // The keyboard is in the list while it is open, and the one it is on is in sight
  useEffect(() => {
    if (!isOpen) return;
    sheet.current.focus({ preventScroll: true });
  }, [isOpen]);
  useEffect(() => {
    if (isOpen) sheet.current.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, active]);

  const choose = (option) => {
    if (option.disabled) return;
    close();
    onChange(option.value === value ? '' : option.value);
  };
  const go = (from, step) => {
    for (let i = from + step; i >= 0 && i < all.length; i += step) if (!all[i].disabled) return i;
    return from;
  };
  const onKeys = (e) => {
    const keys = {
      // In more than one column too, they go on in the order they are read
      ArrowDown: () => setActive(go(active, 1)),
      ArrowRight: () => setActive(go(active, 1)),
      ArrowUp: () => setActive(go(active, -1)),
      ArrowLeft: () => setActive(go(active, -1)),
      Home: () => setActive(go(-1, 1)),
      End: () => setActive(go(all.length, -1)),
      Enter: () => choose(all[active]),
      ' ': () => choose(all[active]),
      Tab: close,
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // A letter goes on to the next choice that begins with it
      const letter = e.key.toLocaleLowerCase();
      const next = [...all.keys()].map((i) => (i + active + 1) % all.length).find((i) => !all[i].disabled && all[i].label.toLocaleLowerCase().startsWith(letter));
      if (next !== undefined) setActive(next);
    }
  };
  const onButtonKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) turn();
    }
  };

  // The choices in runs: those under one name together, the rest each alone
  const runs = all.reduce((list, option, i) => {
    const last = list[list.length - 1];
    if (option.group && last?.group === option.group) last.items.push({ option, i });
    else list.push({ group: option.group, items: [{ option, i }] });
    return list;
  }, []);
  const drawn = ({ option, i }) => (
    <div
      key={option.value}
      id={`${id}-${i}`}
      role="option"
      className={cx('filter-dropdown__option t-body-s', option.value === value && 'is-on', !option.value && 'is-all')}
      lang={option.lang}
      aria-selected={option.value === value}
      aria-disabled={option.disabled || undefined}
      data-active={i === active ? '' : undefined}
      onPointerMove={() => !option.disabled && setActive(i)}
      onClick={() => choose(option)}
    >
      <span className="filter-dropdown__label">{option.label}</span>
    </div>
  );

  return (
    <div className={cx('filter-dropdown', value && 'is-set', isOpen && 'is-open', className)} ref={whole}>
      <button
        type="button"
        ref={button}
        className="filter-dropdown__button t-body"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-label={value ? `${label}: ${chosen.label}` : label}
        onClick={turn}
        onKeyDown={onButtonKey}
      >
        <span className="filter-dropdown__value" lang={chosen.lang}>{chosen.label}</span>
        <PenIcon name="down" className="filter-dropdown__chevron" />
      </button>
      <div
        ref={sheet}
        id={`${id}-list`}
        className="filter-dropdown__sheet"
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
        data-open={isOpen ? '' : undefined}
        data-end={toEnd ? '' : undefined}
        inert={!isOpen}
        onKeyDown={onKeys}
      >
        {/* Choices that have a `group` stand under its name, together: one group, one heading, one line between its columns */}
        {runs.map((run) =>
          run.group ? (
            <div key={run.group} role="group" aria-label={run.group} className="filter-dropdown__group">
              <div className="filter-dropdown__heading t-label" aria-hidden="true">
                {run.group}
              </div>
              <div className="filter-dropdown__in">{run.items.map(drawn)}</div>
            </div>
          ) : (
            run.items.map(drawn)
          ),
        )}
      </div>
    </div>
  );
}
