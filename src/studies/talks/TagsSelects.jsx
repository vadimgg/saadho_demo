import { useEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { linkWithin } from '#sections/parts/list/find/linkWithin.js';
import { FilterDropdown } from '#sections/parts/list/find/FilterDropdown.jsx';
import { languageChoice, topicsChoice } from '#sections/parts/list/find/filterChoices.js';
import './tags-topics.css';
import './tags-selects.css';

/**
 * The filter as one quiet line under the search: "Filters", then a dropdown each for the language and the
 * topics. A dropdown that has nothing chosen says what it is ("Topics"); once something is, it says that, in
 * clay. It opens as a rounded sheet of paper under it, the chosen one underlined with the brush. Under the
 * line, once a topic is chosen, its tags as a list of words to press (as TagsTopics has them). The length is
 * not here. The head stays as it is with one chosen (stays). The count's line leaves its own
 * "language, length" word out (tags-selects.css).
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsSelects({ words, ways, topics, everything, search, choose }) {
  const open = topics.find((topic) => topic.open) ?? null;
  const linkOf = (subject) => linkWithin(subject, { q: search.q, choose });
  // The tags stay readable while they fold away, and are back at once if another topic opens
  const last = useRef(open);
  useEffect(() => {
    if (open) last.current = open;
  });
  const shown = open ?? last.current;
  const language = languageChoice({ words, ways, choose });

  return (
    <>
    <div className="tags-selects" role="group" aria-label={words.heads.filters}>
      {language && <FilterDropdown {...language} />}
      <FilterDropdown {...topicsChoice({ words, topics, everything, search, choose })} />
    </div>
      <div className="tags-topics tags-selects__tags">
      <div className="tags-topics__under" data-open={open ? '' : undefined} inert={!open}>
        <div className="tags-topics__line">
          {shown && (
            <ul className="tags-topics__tags" aria-label={say(words.titleOn, { subject: shown.name })}>
              {shown.tags.map((tag) => (
                <li key={tag.key}>
                  <a className={cx('tags-topics__tag t-body-s', tag.on && 'is-on')} {...(tag.count ? linkOf(tag) : { 'aria-disabled': true })}>
                    <span className="tags-topics__name">
                      {tag.name}
                      <BrushLine />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      </div>
    </>
  );
}
TagsSelects.root = 'has-selects';
TagsSelects.stays = true;
