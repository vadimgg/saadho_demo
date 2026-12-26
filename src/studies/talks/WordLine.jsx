import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useWordsThatFit } from './useWordsThatFit.js';
import './word-line.css';

/**
 * A few plain words in one line, one of them on show, with the brush's line under it. It never wraps and
 * never runs off: it shows the words that fit. The one on show is always among them: if it is none of the
 * words, or has no room where it stands, it takes the last place, and those before it stay where they are.
 * words: [{ key, name, on, link }]
 * other: what is on show when it is none of them, { key, name, link? }
 * label: what the line is, read aloud
 */
export function WordLine({ words, other, label, className }) {
  const line = useRef(null);
  const on = other ? { ...other, on: true } : words.find((word) => word.on);
  const all = other ? [...words.slice(0, -1), on] : words;
  const fit = useWordsThatFit(line, all, on?.key);
  const shown = fit ? fit.map((key) => all.find((word) => word.key === key)).filter(Boolean) : all;
  const out = all.filter((word) => !shown.includes(word));
  return (
    <nav className={cx('word-line', className)} aria-label={label}>
      <ul className="word-line__words t-body-s" ref={line} data-measured={fit ? '' : undefined}>
        {[...shown, ...out].map((word) => {
          const Tag = word.link ? 'a' : 'span';
          return (
            <li
              key={word.key}
              data-key={word.key}
              className={cx('word-line__item', word === on && 'is-on', word.key === other?.key && 'arrive')}
              data-out={out.includes(word) || undefined}
            >
              <Tag className="word-line__word" {...word.link} aria-current={word.on ? 'true' : undefined}>
                <span className="word-line__name">{word.name}</span>
              </Tag>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
