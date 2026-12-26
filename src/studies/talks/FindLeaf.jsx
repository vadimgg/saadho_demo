import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { useFocusAlong } from '#sections/Talks/find/useFocusAlong.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-leaf.css';

/** A name of more letters than this is set smaller on a phone, so it keeps to one line. */
const LONG = 16;

/**
 * The head of the talks as one quiet row: the page's name, "Every subject" and "Search", and the films
 * right under it. All there is to choose lies behind the one word, on a wide sheet over the films. What
 * is chosen becomes the title, with a × for the way back. The search takes the row for its field. Deep in
 * the list there are only films; the row comes back, as a thin bar, on the way up.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindLeaf({ words, subject, everything, saved, topics, index, among, ways, choose, count, search, tools, list }) {
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const seek = useSeek(search, field);
  const finding = search.q !== null;
  // One thing on show: the reader's own list, a subject, or several topics together (other heads choose so)
  const several = among && topics.filter((t) => among.includes(t.key));
  const one = (saved?.on && { key: 'saved', name: saved.name }) || subject || (several && { key: among.join(), name: several.map((t) => t.name).join(', ') });
  const name = one?.name ?? words.heads.title;
  const set = ways.filter((way) => way.said);
  const searchWord = useFocusBack(finding);
  useFocusAlong(head, finding ? 'search' : (one?.key ?? ''));

  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const every = (
    <>
      {words.subjects.every}
      <PenIcon name="down" />
    </>
  );

  return (
    <div className={cx('find-leaf', 'container', finding && 'is-finding')}>
      <div className="find-leaf__head" ref={head}>
        <div className="find-leaf__tools" data-part="find" data-part-in="line">
          {tools}
        </div>
        <div className={cx('find-leaf__name', name.length > LONG && 'is-long')}>
          <h1 className={cx('find-leaf__title', 't-title', finding && 'visually-hidden')} tabIndex={-1}>
            <span className="arrive" key={name}>{name}</span>
          </h1>
          {one && !finding && (
            <a className="find-leaf__back" {...everything.link} aria-label={`${words.heads.back} ${words.heads.allTalks}`}>
              <PenIcon name="close" />
            </a>
          )}
        </div>
        {finding ? (
          <SearchField ref={field} {...{ words, search, choose }} subject={one} open line onClose={search.close} className="find-leaf__field" />
        ) : (
          <>
            {set.length > 0 && (
              <p className="find-leaf__set t-body-s">
                {set.map((way) => (
                  <button key={way.key} type="button" className="find-leaf__way arrive" onClick={() => choose({ [way.key]: null })}>
                    {way.said}
                    <PenIcon name="close" />
                    <span className="visually-hidden">: {words.sentence.takeOff}</span>
                  </button>
                ))}
              </p>
            )}
            <span className="find-leaf__words t-body-s">
              {/* Until the script is there, and without it, the word leads to the list at the page's foot */}
              {hydrated ? (
                <button type="button" className="find-leaf__word" aria-haspopup="dialog" onClick={openSheet}>{every}</button>
              ) : (
                <a className="find-leaf__word" href={`${everything.link.href}#every-subject`}>{every}</a>
              )}
              <button type="button" className="find-leaf__word find-leaf__search" ref={searchWord} aria-label={words.search.open} onPointerDown={search.wake} onClick={seek}>
                <PenIcon name="search" />
                <span className="find-leaf__said">{words.search.open}</span>
              </button>
            </span>
          </>
        )}
      </div>
      {list()}
      {!finding && (
        <StayingBar
          upwards
          head={head}
          now={name}
          every={words.subjects.every}
          search={words.search.open}
          onChange={openSheet}
          onNear={search.wake}
          onSearch={seek}
        />
      )}
      {hydrated && createPortal(<SubjectSheet wide controllerRef={sheet} topics={index} {...{ words, everything, saved, ways, choose, count }} />, document.body)}
    </div>
  );
}
FindLeaf.wide = true;
FindLeaf.saysCount = true;
FindLeaf.tagLinks = true;

/** Gives the keyboard back to what began the search, once it has ended. Returns the ref for that. */
function useFocusBack(finding) {
  const began = useRef(null);
  const was = useRef(finding);
  useEffect(() => {
    if (was.current && !finding && document.activeElement === document.body) began.current.focus({ preventScroll: true });
    was.current = finding;
  }, [finding]);
  return began;
}
