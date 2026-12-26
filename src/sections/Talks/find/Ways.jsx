import { useId } from 'react';
import './ways.css';

/**
 * How the list is narrowed: the language, the length. Each a row of a few words, one of them chosen;
 * what would leave no talk can't be.
 * ways: [{ key, name, value, options: [{ value, label, lang, count }] }];  choose({ [key]: value })
 */
export function Ways({ ways, choose }) {
  const id = useId();
  return ways.map((way) => (
    <div className="ways" key={way.key} role="radiogroup" aria-labelledby={`${id}-${way.key}`}>
      <span className="ways__name t-meta" id={`${id}-${way.key}`}>{way.name}</span>
      <div className="ways__row">
        {way.options.map(({ value, label, lang, count }) => (
          <label key={label} className="ways__one t-body-s" lang={lang}>
            <input
              type="radio"
              className="ways__radio"
              name={`${id}-${way.key}`}
              checked={value === way.value}
              disabled={!count && value !== way.value}
              onChange={() => choose({ [way.key]: value })}
            />
            {label}
          </label>
        ))}
      </div>
    </div>
  ));
}
