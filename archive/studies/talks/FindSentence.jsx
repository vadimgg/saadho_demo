import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './find-sentence.css';

/**
 * The head of the talks as a sentence: "Talks on anger in Hindi". On a phone the subject is pressed to
 * choose another, on the sheet of subjects, and under it are the search and the words to begin with, or
 * the tags of the topic; once it has gone by, a thin bar under the header says it still. Searching, it
 * folds away and the field stays. On a laptop it stands in the page's margin, with the subjects always
 * there.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindSentence({ words, subject, everything, saved, topics, among, first, ways, choose, count, search, tools, children }) {
  const { sentence } = words;
  const compact = useMediaQuery(NAV_COMPACT);
  const hydrated = useHydrated();
  const said = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const searching = search.q !== null;
  const open = topics.find((t) => t.open);
  const lead = saved?.on ? sentence.talksYou : sentence.talksOn;
  const now = saved?.on ? sentence.saved : subject?.name ?? (among ? topics.filter(({ key }) => among.includes(key)).map(({ name }) => name).join(', ') : sentence.everything);
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const seek = () => {
    search.open();
    // In the same press, or a phone keeps its keyboard down
    field.current.focus({ preventScroll: true });
  };
  const word = (
    <span className="find-sentence__subject arrive" key={now}>
      {now}
    </span>
  );

  return (
    <div className={cx('find-sentence', 'container', searching && 'is-searching')}>
      {/* Where the head is only the field, a study's menu has a line over it */}
      <div className="find-sentence__side" data-part="find" data-part-in={compact && searching ? 'line' : undefined}>
        {tools}
        <div className="find-sentence__say" ref={said} inert={compact && searching}>
          <div>
            <h1 className="find-sentence__title t-display">
              {lead}
              <br />
              {compact ? (
                <button type="button" className="find-sentence__word" aria-haspopup="dialog" aria-label={`${now}. ${sentence.change}`} onClick={openSheet}>
                  {word}
                  <PenIcon name="down" />
                </button>
              ) : (
                <span className="find-sentence__word">{word}</span>
              )}
            </h1>
            {ways.some((way) => way.said) && (
              <p className="find-sentence__ways">
                {ways.filter((way) => way.said).map((way) => (
                  <button key={way.key} type="button" className="find-sentence__way t-body arrive" onClick={() => choose({ [way.key]: null })}>
                    {way.said}
                    <PenIcon name="close" />
                    <span className="visually-hidden">: {sentence.takeOff}</span>
                  </button>
                ))}
              </p>
            )}
          </div>
        </div>
        <SearchField
          ref={field}
          {...{ words, search, subject, choose }}
          open={searching}
          // A press takes the page on a phone; reached by Tab, nothing changes until a letter is typed
          onOpen={() => compact && !searching && seek()}
          onClose={search.close}
          className="find-sentence__search"
        />
        {!saved?.on && <div className="find-sentence__rail">
          {(open ? open.tags : first).map((tag) => {
            // Pressed again, a tag is taken off: its topic is on show
            const link = tag.on && open ? open.link : tag.link;
            return (
              <Chip key={tag.key} {...link} aria-current={tag.on || undefined} on={tag.on} count={open && tag.count} icon={tag.on && <PenIcon name="close" />}>
                {tag.name}
              </Chip>
            );
          })}
          {!open && hydrated && (
            <Chip aria-haspopup="dialog" onClick={openSheet}>
              {words.subjects.every}
            </Chip>
          )}
        </div>}
        <div className="find-sentence__margin">
          <Ways ways={ways} choose={choose} />
          <SubjectList everything={everything} saved={saved} topics={topics} tags small className="find-sentence__subjects" />
        </div>
      </div>
      <div className="find-sentence__list">{children}</div>
      {compact && !searching && (
        <StayingBar head={said} lead={lead} now={now} change={sentence.change} search={words.search.open} onChange={openSheet} onNear={search.wake} onSearch={seek} />
      )}
      {compact && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, saved, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}
