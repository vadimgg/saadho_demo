import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { CornerPaper } from './CornerPaper.jsx';
import { useCornerPaper } from './useCornerPaper.js';
import { useCornerPlace } from './useCornerPlace.js';
import { useFocusAlong } from '#sections/Talks/find/useFocusAlong.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-corner.css';

/**
 * The head of the talks as a cell among them: nothing stands over the films. On a laptop the page's name,
 * "Every subject" and "Search" have the top of the third column, beside the newest. The word unfolds the
 * cell itself into a paper, down that column, with every subject on it; the films close up into the other
 * two and change as one chooses. On a phone the newest comes first, then the name and the two words, which
 * open the sheet of subjects. What is chosen becomes the name, with a × for the way back.
 *
 * The head stands beside the list in the page, and lies over the place the list keeps for it
 * (useCornerPlace): so its h1 comes first, and its field is the same one while the films give way to what
 * is found.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindCorner({ words, subject, everything, saved, topics, index, among, ways, choose, count, search, tools, list }) {
  const hydrated = useHydrated();
  const compact = useMediaQuery(NAV_COMPACT);
  const root = useRef(null);
  const top = useRef(null);
  const place = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const paper = useCornerPaper(root, compact);

  // One thing on show: the reader's own list, a subject, or several topics together (other heads choose so)
  const several = among && topics.filter((t) => among.includes(t.key));
  const one = (saved?.on && { key: 'saved', name: saved.name }) || subject || (several && { key: among.join(), name: several.map((t) => t.name).join(', ') });
  const name = one?.name ?? words.heads.title;
  const view = one?.key ?? '';
  const set = ways.filter((way) => way.said);
  const narrowed = Boolean(one || set.length);
  const near = subject && !subject.isTag ? (topics.find((t) => t.open)?.tags ?? []) : [];

  // On a laptop the films stay until something is typed: the field is open over what was on show (`asking`)
  const finding = search.q !== null;
  const [asking, setAsking] = useState(null);
  const seeking = finding || (!compact && asking === view);
  const step = useSeek(search, field);
  const seek = () => {
    if (compact) return step();
    flushSync(() => {
      paper.close();
      setAsking(view);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    field.current.focus({ preventScroll: true });
  };
  const stop = () => {
    setAsking(null);
    if (finding) search.close();
  };
  useFocusBack(root, seeking);
  useFocusAlong(top, seeking ? 'search' : [view, ...set.map((way) => way.value)].filter(Boolean).join('|'));

  useCornerPlace(root, top, place);

  const openSubjects = (e) => {
    if (compact) sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
    else paper.turn(e);
  };
  const every = (
    <>
      {words.subjects.every}
      <PenIcon name="down" />
    </>
  );
  // The two words, in the corner and, on a narrow screen, after the newest
  const twoWords = (
    <p className="find-corner__words t-body-s">
      {/* Until the script is there, and without it, the word leads to the list at the page's foot */}
      {hydrated ? (
        <button
          type="button"
          className="find-corner__word find-corner__every"
          onClick={openSubjects}
          {...(compact ? { 'aria-haspopup': 'dialog' } : { 'aria-expanded': paper.open, 'aria-controls': paper.id })}
        >
          {every}
        </button>
      ) : (
        <a className="find-corner__word find-corner__every" href={`${everything.link.href}#every-subject`}>{every}</a>
      )}
      <button type="button" className="find-corner__word find-corner__search" aria-label={words.search.open} onPointerDown={search.wake} onClick={seek}>
        <PenIcon name="search" />
        <span className="find-corner__said">{words.search.open}</span>
      </button>
    </p>
  );

  return (
    <div
      ref={root}
      className={cx('find-corner', 'container', narrowed && 'is-narrowed', finding && 'is-finding', paper.open && 'has-paper', paper.beside && 'is-beside')}
    >
      <div className="find-corner__side">
        {tools && (
          <div className="find-corner__tools" data-part="find" data-part-in="line">
            {tools}
          </div>
        )}
        <div className="find-corner__head">
          <div className="find-corner__top" ref={top}>
            <div className="find-corner__name">
              <h1 className="find-corner__title t-title" tabIndex={-1}>
                <span className="arrive" key={name}>{name}</span>
              </h1>
              {/* No line begins with the × */}
              {one && '\u2060'}
              {one && (
                <a
                  className="find-corner__back"
                  {...everything.link}
                  // While it is being searched in, only the subject goes
                  {...(finding && { onClick: (e) => { e.preventDefault(); choose({ topic: null, tag: null, q: search.q }); field.current.focus(); } })}
                  aria-label={`${words.heads.back} ${words.heads.allTalks}`}
                >
                  <PenIcon name="close" />
                </a>
              )}
            </div>
            {seeking ? (
              <SearchField
                ref={field}
                {...{ words, choose }}
                search={{ ...search, wake: () => { if (!compact) setAsking(view); search.wake(); } }}
                // On a laptop it is said over the field already
                subject={compact ? one : null}
                placeholder={!compact && one ? words.search.within : undefined}
                open
                line
                onClose={stop}
                className="find-corner__field"
              />
            ) : twoWords}
          </div>
          {!seeking && (set.length > 0 || near.length > 0) && (
            <div className="find-corner__more t-body-s">
              {set.map((way) => (
                <button key={way.key} type="button" className="find-corner__set" onClick={() => choose({ [way.key]: null })}>
                  {way.said}
                  <PenIcon name="close" />
                  <span className="visually-hidden">: {words.sentence.takeOff}</span>
                </button>
              ))}
              {near.length > 0 && (
                <ul className="find-corner__near arrive" key={view}>
                  {near.map((tag) => (
                    <li key={tag.key}>
                      <a className="find-corner__tag" {...tag.link}>{tag.name}</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {hydrated && !compact && <CornerPaper {...paper} topics={index} {...{ words, everything, saved, ways, choose }} />}
        </div>
      </div>
      <div className="find-corner__list" ref={paper.list}>
        {list(null, {
          cell: (
            <div className="find-corner__place" ref={place}>
              <div className="find-corner__row">
                <p className="t-title" aria-hidden="true">{name}</p>
                {twoWords}
              </div>
            </div>
          ),
        })}
      </div>
      {!finding && (
        <StayingBar
          // It watches one element: another is the head's where the page is another
          key={`${compact}|${narrowed}`}
          upwards
          head={compact && !narrowed ? place : top}
          className={paper.open && 'find-corner__bar--off'}
          now={name}
          every={words.subjects.every}
          search={words.search.open}
          onChange={openSubjects}
          onNear={search.wake}
          onSearch={seek}
        />
      )}
      {hydrated && compact && createPortal(<SubjectSheet wide controllerRef={sheet} topics={index} {...{ words, everything, saved, ways, choose, count }} />, document.body)}
    </div>
  );
}
FindCorner.wide = true;
FindCorner.saysCount = true;
FindCorner.tagLinks = true;
FindCorner.keepsCell = true;

/** Gives the keyboard back to the word that began the search, once it has ended. */
function useFocusBack(root, seeking) {
  const was = useRef(seeking);
  useEffect(() => {
    if (was.current && !seeking && document.activeElement === document.body) {
      [...root.current.querySelectorAll('.find-corner__search')].find((el) => el.checkVisibility({ visibilityProperty: true }))?.focus({ preventScroll: true });
    }
    was.current = seeking;
  }, [root, seeking]);
}
