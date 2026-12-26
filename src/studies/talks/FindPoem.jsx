import { Fragment, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { QuietWays } from '#sections/Talks/find/QuietWays.jsx';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { TopBar } from '#sections/Talks/find/TopBar.jsx';
import { useFocusAlong } from '#sections/Talks/find/useFocusAlong.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-poem.css';

/**
 * The head of the talks as words on the paper: what people come with, set as a few lines of a poem,
 * and an open line for one's own. No picture and no box. A word pressed stands alone, with those near
 * it under it. Every other subject is one press away, on the site's sheet.
 * The words are `poem` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindPoem({ words, subject, everything, saved, topics, among, ways, choose, count, search, tools, list }) {
  const topic = topics.find((t) => t.open);
  const lines = linesOf(words.poem.lines, topics);
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const finding = search.q !== null;
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek(search, field);
  // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
  const begin = () => compact && !finding && seek();
  // One thing on show: the reader's own list, a subject, or several topics together (other heads choose so)
  const several = among && topics.filter((t) => among.includes(t.key));
  const one = (saved?.on && { key: 'saved', name: saved.name }) || subject || (several && { key: among.join(), name: several.map((t) => t.name).join(', ') });
  const near = topic?.tags ?? several ?? [];
  const view = finding ? '' : (one?.key ?? '');
  useFocusAlong(head, view);

  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });

  return (
    <div className="find-poem container">
      <div className="find-poem__head" data-part="find" ref={head}>
        {tools}
        {finding && <h1 className="visually-hidden">{words.heads.title}</h1>}
        {!finding && !one && (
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
        {!finding && one && (
          <>
            <TopBar
              words={words}
              onNear={search.wake}
              onSearch={seek}
              {...(subject?.isTag && topic ? { to: topic.name, back: topic.link } : { to: words.heads.allTalks, back: everything.link })}
            />
            <div className="find-poem__one arrive" key={one.key}>
              <h1 className={one.name.length > 16 ? 't-title' : 't-display'} tabIndex={-1}>{one.name}</h1>
              <Ornament name="rule-m" className="find-poem__rule" />
              {near.length > 0 && (
                <ul className="find-poem__near">
                  {near.map((tag) => (
                    <li key={tag.key}>
                      {/* Pressed again, a tag is taken off: its topic is on show */}
                      <Chip {...(tag.on ? topic.link : tag.link)} aria-current={tag.on || undefined} on={tag.on} count={tag.count} icon={tag.on && <PenIcon name="close" />}>
                        {tag.name}
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
        {(finding || !one) && (
          <SearchField ref={field} {...{ words, search, choose }} subject={one} open={finding} line placeholder={words.poem.own} onOpen={begin} onClose={search.close} className="find-poem__field" />
        )}
        {!finding && (
          <button type="button" className="find-poem__every t-body-s" aria-haspopup="dialog" onClick={openSheet}>
            {words.subjects.every}
            <PenIcon name="down" />
          </button>
        )}
      </div>
      <div className="find-poem__list">{list(<QuietWays {...{ words, saved, ways, choose }} />)}</div>
      <StayingBar
        head={head}
        now={one?.name ?? words.heads.allTalks}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
      />
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, saved, topics, ways, choose, count }} />, document.body)}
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
