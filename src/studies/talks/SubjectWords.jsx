import { cx } from '#lib/cx.js';
import './subject-words.css';

/**
 * Subjects as words standing in a picture, where a chip's paper would cover it: each a name in the
 * serif, the chosen one underlined by the brush.
 * subjects: [{ key, name, count, on, link }];  counts: say how many talks each has
 * backTo:   the link of the chosen one, pressed again
 */
export function SubjectWords({ subjects, counts = false, backTo, className }) {
  return (
    <ul className={cx('subject-words', className)}>
      {subjects.map(({ key, name, count, on, link }) => (
        <li key={key}>
          <a className={cx('subject-words__word t-heading', on && 'is-on')} {...(on && backTo ? { ...backTo, 'aria-current': 'true' } : link)}>
            <span>{name}</span>
            {counts && <span className="subject-words__count t-body-s">{count}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
