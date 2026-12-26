import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SubjectSheet } from './SubjectSheet.jsx';
import { Ways } from './Ways.jsx';
import './find-sentence.css';

/**
 * The head of the talks as a sentence: "Talks on anger in Hindi". On a phone the subject is pressed to
 * choose another, on the sheet of subjects, and under it are the words to begin with, or the tags of
 * the topic; once it has gone by, a thin bar under the header says it still. On a laptop it stands in
 * the page's margin, with the subjects always there.
 * What it is given: README.md.
 */
export function FindSentence({ words, subject, everything, topics, among, first, ways, choose, count, tools, children }) {
  const { sentence } = words;
  const compact = useMediaQuery(NAV_COMPACT);
  const hydrated = useHydrated();
  const said = useRef(null);
  const gone = useGoneBy(said);
  const sheet = useRef(null);
  const open = topics.find((t) => t.open);
  const now = subject?.name ?? (among ? topics.filter(({ key }) => among.includes(key)).map(({ name }) => name).join(', ') : sentence.everything);
  const change = `${now}. ${sentence.change}`;
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const word = (
    <span className="find-sentence__subject arrive" key={now}>
      {now}
    </span>
  );

  return (
    <div className="find-sentence container">
      <div className="find-sentence__side" data-part="find">
        {tools}
        <h1 className="find-sentence__title t-display" ref={said}>
          {sentence.talksOn}
          <br />
          {compact ? (
            <button type="button" className="find-sentence__word" aria-haspopup="dialog" aria-label={change} onClick={openSheet}>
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
        <div className="find-sentence__rail">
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
        </div>
        <div className="find-sentence__margin">
          <Ways ways={ways} choose={choose} />
          <SubjectList everything={everything} topics={topics} tags small className="find-sentence__subjects" />
        </div>
      </div>
      <div className="find-sentence__list">{children}</div>
      {compact && (
        <div className={cx('find-sentence__bar', gone && 'is-on')} inert={!gone}>
          <button type="button" className="find-sentence__again t-statement-s" aria-haspopup="dialog" aria-label={change} onClick={openSheet}>
            <span>
              {sentence.talksOn} <span className="find-sentence__now">{now}</span>
            </span>
            <PenIcon name="down" />
          </button>
        </div>
      )}
      {compact && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}

/** Whether an element has gone up under the header. */
function useGoneBy(ref) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    const watch = new IntersectionObserver(([e]) => setGone(!e.isIntersecting && e.boundingClientRect.top < header), { rootMargin: `${-header}px 0px 0px 0px` });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return gone;
}
