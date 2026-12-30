import { useEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { linkWithin } from '#sections/parts/list/find/linkWithin.js';
import './tags-topics.css';

/**
 * The way to subjects from the head: every topic as a word in one row, and under the open one its tags.
 * The head stays as it is with one chosen (stays), so topics and tags are in sight together: the topic that holds what is chosen is underlined, and what is chosen among its tags too.
 * A phone slides the topics along one line and brings the open one into sight; a laptop sets them in lines.
 * named: each row has its name before it ("Topics", "Tags"), for a filter that has other rows beside them (TagsFilter)
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsTopics({ words, topics, everything, search, choose, named = false }) {
  const linkOf = (subject) => linkWithin(subject, { q: search.q, choose });
  const open = topics.find((topic) => topic.open) ?? null;
  // The tags stay readable while they fold away, and are back at once if another topic opens
  const last = useRef(open);
  useEffect(() => {
    if (open) last.current = open;
  });
  const shown = open ?? last.current;

  // The open topic stands in the middle of the row where it slides: at once as the page opens, gliding once it changes.
  // The row is moved itself, never the page
  const row = useRef(null);
  const seen = useRef(null);
  useEffect(() => {
    const el = row.current;
    const word = open && el?.querySelector(`[data-key="${open.key}"]`);
    if (!word || seen.current === open.key) return;
    const first = seen.current === null;
    seen.current = open.key;
    const left = el.scrollLeft + word.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth - word.offsetWidth) / 2;
    el.scrollTo({ left, behavior: first || prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [open]);

  return (
    <div className={cx('tags-topics', named && 'tags-topics--named')}>
      <div className="tags-topics__line">
        {named && <span className="tags-topics__label t-meta">{words.heads.topics}</span>}
        <ul className="tags-topics__topics" ref={row} aria-label={words.heads.title}>
          <li data-key="all">
            <a className={cx('tags-topics__word t-body', everything.on && 'is-on')} {...linkOf(everything)}>
              <span className="tags-topics__name">
                {words.heads.all}
                <BrushLine />
              </span>
            </a>
          </li>
          {topics.map((topic) => (
            <li key={topic.key} data-key={topic.key}>
              <a className={cx('tags-topics__word t-body', topic.open && 'is-open', topic.on && 'is-on')} {...linkOf(topic)}>
                <span className="tags-topics__name">
                  {topic.name}
                  <BrushLine />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="tags-topics__under" data-open={open ? '' : undefined} inert={!open}>
        <div className="tags-topics__line">
          {named && <span className="tags-topics__label t-meta">{words.heads.tags}</span>}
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
  );
}
TagsTopics.root = 'has-topics';
TagsTopics.stays = true;
