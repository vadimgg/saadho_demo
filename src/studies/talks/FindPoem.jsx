import { Fragment, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { QuietWays } from './QuietWays.jsx';
import { SearchField } from './SearchField.jsx';
import { StayingBar } from './StayingBar.jsx';
import { TopBar } from './TopBar.jsx';
import { useFinding } from './useFinding.js';
import { useFocusAlong } from './useFocusAlong.js';
import './find-poem.css';

/**
 * The head of the talks as words on the paper: what people come with, set as a few lines of a poem,
 * and an open line for one's own. No picture and no box. A word pressed stands alone, with those near
 * it under it; every subject with all its words is one press away, set as a book's index.
 * The words are `poem` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindPoem({ words, subject, everything, topics, ways, choose, count, search, tools, children }) {
  const topic = topics.find((t) => t.open);
  const lines = linesOf(words.poem.lines, topics);
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const { finding, seek, stop } = useFinding(search, field);
  const view = finding ? '' : (subject?.key ?? '');
  useFocusAlong(head, view);

  // The index was opened over this view; another closes it
  const [openedOn, setOpenedOn] = useState(null);
  const index = openedOn === view;
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });

  return (
    <div className="find-poem container">
      <div className="find-poem__head" data-part="find" ref={head}>
        {tools}
        {finding && <h1 className="visually-hidden">{words.heads.title}</h1>}
        {!finding && !subject && (
          <div className="find-poem__whole">
            <h1 className="find-poem__title t-label" tabIndex={-1}>{words.heads.title}</h1>
            {lines.map((line) => (
              <p className="find-poem__line" key={line[0].said}>
                {line.map(({ said, subject: { key, link } }, i) => (
                  <Fragment key={key}>
                    {i > 0 && <Ornament name="dot" className="find-poem__dot" />}
                    <a className="find-poem__word t-title arrive" data-opens={key} {...link}>{said}</a>
                  </Fragment>
                ))}
              </p>
            ))}
          </div>
        )}
        {!finding && subject && (
          <>
            <TopBar
              words={words}
              onSearch={seek}
              {...(subject.isTag && topic ? { to: topic.name, back: topic.link } : { to: words.heads.allTalks, back: everything.link })}
            />
            <div className="find-poem__one arrive" key={subject.key}>
              <h1 className={subject.name.length > 16 ? 't-title' : 't-display'} tabIndex={-1}>{subject.name}</h1>
              <Ornament name="rule-m" className="find-poem__rule" />
              <ul className="find-poem__near">
                {topic?.tags.map((tag) => (
                  <li key={tag.key}>
                    {/* Pressed again, a tag is taken off: its topic is on show */}
                    <Chip {...(tag.on ? topic.link : tag.link)} aria-current={tag.on || undefined} on={tag.on} count={tag.count} icon={tag.on && <PenIcon name="close" />}>
                      {tag.name}
                    </Chip>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
        {(finding || !subject) && (
          <SearchField ref={field} {...{ words, search, subject, choose }} open={finding} line placeholder={words.poem.own} onClose={stop} className="find-poem__field" />
        )}
      </div>
      <QuietWays {...{ words, ways, choose }}>
        <button type="button" aria-expanded={index} aria-controls="find-poem-index" onClick={() => setOpenedOn(index ? null : view)}>
          {words.subjects.every}
          <PenIcon name="down" />
        </button>
      </QuietWays>
      <ul className={cx('find-poem__index arrive', index && 'is-open')} id="find-poem-index">
        {topics.map((t) => (
          <li key={t.key} className="find-poem__entry">
            <a className="find-poem__topic t-heading" {...t.link}>{t.name}</a>
            <p className="find-poem__tags">
              {t.tags.map((tag) => (
                <a key={tag.key} className="t-body-s" {...tag.link}>{tag.name}</a>
              ))}
            </p>
          </li>
        ))}
      </ul>
      {children}
      <StayingBar
        head={head}
        now={subject?.name ?? words.heads.allTalks}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onSearch={seek}
      />
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}

/** The lines, each word with the subject it leads to; a subject with no talk just now is left out. */
function linesOf(lines, topics) {
  const all = new Map(topics.flatMap((t) => [t, ...t.tags]).map((s) => [s.key, s]));
  return lines
    .map((line) => Object.entries(line).flatMap(([said, key]) => (all.has(key) ? { said, subject: all.get(key) } : [])))
    .filter((line) => line.length);
}
