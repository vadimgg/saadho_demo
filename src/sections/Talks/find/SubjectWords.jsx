import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './subject-words.css';

/**
 * Subjects as words standing in a picture, where a chip's paper would cover it: each a name in the
 * serif, the chosen one underlined by the brush.
 * subjects: [{ key, name, count, on, link }];  counts: say how many talks each has
 * backTo:   the link of the chosen one, pressed again, or what it changes in its own ({ onClick })
 * role:     the words' role of type;  closes: the chosen one has a ×, where its head shows it
 */
export function SubjectWords({ subjects, counts = false, backTo, role = 't-heading', closes = false, className }) {
  return (
    <ul className={cx('subject-words', className)}>
      {subjects.map(({ key, name, count, on, link }) => (
        <li key={key}>
          <a className={cx('subject-words__word', role, on && 'is-on')} {...link} {...(on && backTo && { ...backTo, 'aria-current': 'true' })}>
            <span>{name}</span>
            {counts && <span className="subject-words__count t-body-s">{count}</span>}
            {closes && on && <PenIcon name="close" />}
          </a>
        </li>
      ))}
    </ul>
  );
}
