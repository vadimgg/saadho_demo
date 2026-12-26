import { cx } from '#lib/cx.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import './ink-field.css';

export function FieldChevron() {
  return <svg className="hp-field__chevron" viewBox="0 0 11 7" aria-hidden="true"><path d="M1 1.2Q3.4 3.4 5.5 5.4Q7.8 3 10 1.2" /></svg>;
}

export function InkField({ id, label, messages, error, half, children }) {
  return (
    <div className={cx('hp-field', half && 'hp-field--half', error && 'is-wrong')} data-sheet-field data-rise>
      <div className="hp-field__top t-meta">
        <label className="t-strong" htmlFor={id}>{label}</label>
        <span className="hp-field__messages">
          {Object.values(messages).map((message) => (
            <span key={message} className="hp-field__space" aria-hidden="true">{message}</span>
          ))}
          <span className="hp-field__error" id={`${id}-error`} aria-live="polite">{error}</span>
        </span>
      </div>
      <div className="hp-field__row">
        {children}
        <InkLine className="ink-line--writing" />
      </div>
    </div>
  );
}
