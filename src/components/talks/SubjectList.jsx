import { cx } from '#lib/cx.js';
import './subject-list.css';

/**
 * The subjects as rows, each its name and how many talks it has, ruled apart; the one on show marked
 * with a dot. Each is a link (find/README.md: `link`).
 * everything: the row before them all, if it has one
 * topics:     [{ key, name, count, on, open, link, tags }]
 * tagNames:   under each topic, what it holds
 * tags:       under the open topic, its tags to choose
 * small:      closer rows, for a margin
 */
export function SubjectList({ everything, topics, tagNames = false, tags = false, small = false, className }) {
  const name = cx('subject-list__name', small ? 't-highlight' : 't-heading');
  return (
    <ul className={cx('subject-list', small && 'subject-list--small', className)}>
      {everything && (
        <li className="subject-list__item">
          <a className="subject-list__row" {...everything.link}>
            <span className={name}>{everything.name}</span>
            <span className="subject-list__count t-body-s">{everything.count}</span>
          </a>
        </li>
      )}
      {topics.map((topic) => (
        <li key={topic.key} className="subject-list__item">
          <a className={cx('subject-list__row', topic.open && 'is-open')} {...topic.link}>
            <span className={name}>{topic.name}</span>
            <span className="subject-list__count t-body-s">{topic.count}</span>
            {tagNames && <span className="subject-list__holds t-body-s">{topic.tags.map((t) => t.name).join(', ')}</span>}
          </a>
          {tags && topic.open && (
            <ul className="subject-list__tags arrive">
              {topic.tags.map((tag) => (
                <li key={tag.key}>
                  <a className="subject-list__tag t-body-s" {...tag.link}>
                    <span>{tag.name}</span>
                    <span className="subject-list__count">{tag.count}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
