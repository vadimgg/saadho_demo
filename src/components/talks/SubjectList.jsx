import { cx } from '#lib/cx.js';
import './subject-list.css';

const linkOf = ({ count, on, link }) => (count || on ? link : { 'aria-disabled': true });

/**
 * The subjects as rows, each its name and how many talks it has, ruled apart; the one on show marked
 * with a dot, and in sight when the sheet that holds them opens (data-in-sight: forms/sheet). Each is a
 * link (find/README.md: `link`).
 * everything: the row before them all, if it has one
 * saved:      the row of the reader's own list, if there is one
 * topics:     [{ key, name, count, on, open, link, tags }]
 *             (one without a talk, count 0, is pale and leads nowhere)
 * tagNames:   under each topic, what it holds
 * tagLinks:   the same, each to choose
 * tags:       under the open topic, its tags to choose
 * small:      closer rows, for a margin
 */
export function SubjectList({ everything, saved, topics, tagNames = false, tagLinks = false, tags = false, small = false, className }) {
  const name = cx('subject-list__name', small ? 't-highlight' : 't-heading');
  return (
    <ul className={cx('subject-list', small && 'subject-list--small', className)}>
      {[everything, saved].filter(Boolean).map((row) => (
        <li key={row.name} className="subject-list__item">
          <a className="subject-list__row" {...row.link}>
            <span className={name}>{row.name}</span>
            <span className="subject-list__count t-body-s">{row.count}</span>
          </a>
        </li>
      ))}
      {topics.map((topic) => (
        <li key={topic.key} className="subject-list__item">
          <a
            className={cx('subject-list__row', topic.open && 'is-open', tagLinks && topic.tags.length > 0 && 'has-words')}
            data-in-sight={topic.open || undefined}
            {...linkOf(topic)}
          >
            <span className={name}>{topic.name}</span>
            <span className="subject-list__count t-body-s">{topic.count}</span>
            {tagNames && <span className="subject-list__holds t-body-s">{topic.tags.map((t) => t.name).join(', ')}</span>}
          </a>
          {tagLinks && topic.tags.length > 0 && (
            <ul className="subject-list__words t-body-s">
              {topic.tags.map((tag) => (
                <li key={tag.key}>
                  <a className="subject-list__word" {...linkOf(tag)}>
                    <span>{tag.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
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
