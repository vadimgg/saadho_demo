import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '../lib/cx.js';
import './study-switcher.css';

/**
 * Prototype: a small pill that opens a sheet of rows, each a name and its choices as chips, the
 * one on show marked. A row's name may be a button (`onLabel`: to scroll to what it is about).
 * A row with fewer than two choices has nothing to choose, so it isn't shown. Esc closes the
 * sheet and returns to the pill. The program study (StudyProgramPage) and the archive's gallery
 * (src/archive/ArchivePage) each give it their rows.
 *
 * label: the pill's word, which also names the sheet for screen readers
 * rows:  [{ key, label, choices: string[], current, onChoose(name), onLabel?, close? }]; a row
 *        with `close` folds the sheet once a choice is made (a choice that takes you somewhere)
 */
export function StudySwitcher({ label, rows }) {
  const [open, setOpen] = useState(false);
  const pill = useRef(null);
  const sheetId = useId();
  const shown = rows.filter((row) => row.choices.length > 1);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      pill.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!shown.length) return null;
  return (
    <div className="study-switcher">
      {open && (
        <div className="study-switcher__sheet" id={sheetId} role="group" aria-label={label}>
          {shown.map((row) => (
            <div key={row.key} className="study-switcher__row">
              {row.onLabel ? (
                <button type="button" className="study-switcher__kind t-body-s t-strong" onClick={row.onLabel}>
                  {row.label}
                </button>
              ) : (
                <span className="study-switcher__kind t-body-s t-strong">{row.label}</span>
              )}
              <div className="study-switcher__chips">
                {row.choices.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={cx('study-switcher__chip', 't-meta', name === row.current && 'is-current')}
                    aria-pressed={name === row.current}
                    onClick={() => {
                      row.onChoose(name);
                      if (row.close) setOpen(false);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        ref={pill}
        className="study-switcher__pill t-label"
        aria-expanded={open}
        aria-controls={open ? sheetId : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </button>
    </div>
  );
}
