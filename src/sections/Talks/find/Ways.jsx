import { useId } from 'react';
import { cx } from '#lib/cx.js';
import './ways.css';

/**
 * How the list is narrowed: the language, the length. Each a row of a few words, one of them chosen;
 * what would leave no talk can't be.
 * quiet: with how many there are of each, no frame, and as many lines as it needs; the name is only read out
 * plain: words only, no frame and no counts; the one chosen has the brush's line under it
 * ways: [{ key, name, value, options: [{ value, label, lang, count }] }];  choose({ [key]: value })
 */
export function Ways({ ways, choose, quiet = false, plain = false }) {
  const id = useId();
  return ways.map((way) => (
    <div className={cx('ways', quiet && 'ways--quiet', plain && 'ways--plain')} key={way.key} role="radiogroup" aria-labelledby={`${id}-${way.key}`}>
      <span className={quiet ? 'visually-hidden' : 'ways__name t-meta'} id={`${id}-${way.key}`}>{way.name}</span>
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
            {plain ? <span className={value ? 'ways__word' : 'ways__word ways__word--any'}>{label}</span> : label}
            {quiet && <span className="ways__count">{count}</span>}
          </label>
        ))}
      </div>
    </div>
  ));
}
