import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useListContext } from '#components/ListContext.js';
import { useOpens } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { useMonth } from '../bar/useReading.js';
import { MoreFoot } from './MoreFoot.jsx';
import { piecesOf } from './piecesOf.js';
import { TimeHead } from './TimeHead.jsx';
import { YearsPanel } from './YearsPanel.jsx';
import './more-years.css';

/**
 * The list as a book with a chapter for each year. A year's name stands over its talks, and the year
 * one is in stays in sight in the bar under the header, at the end of the line that is there already.
 * A press on it opens the years, and the months of this one, and one more goes there.
 * What it is given: README.md. Foot: what stands under the list, given the same
 */
export function MoreYears({ draw, Foot = MoreFoot, ...way }) {
  const { words, items, times, began, link, rested, isAway } = way;
  const { bar } = useListContext();
  const list = useRef(null);
  const years = { words, times, link, reading: { within: list, items } };
  let at = way.first;

  return (
    <div className="more-years" ref={list} data-list="" data-away={isAway || undefined}>
      {piecesOf(items, began, times.length > 0).map(({ key, time, items: own }) => {
        const chapter = time && times.length > 0 ? chapterOf(own, time.length, times, words) : null;
        return (
          <section className="more-years__year" key={key} aria-label={chapter ? timeInWords(chapter.time) : undefined}>
            {chapter && (
              <TimeHead
                as="h2"
                ref={arrives}
                name={timeInWords(chapter.time)}
                className="more-years__name"
                data-part="more"
                data-head={chapter.time}
                opens={(name) => <ChapterYears {...years} own={own}>{name}</ChapterYears>}
              >
                {chapter.count && <span className="visually-hidden">{chapter.count}</span>}
              </TimeHead>
            )}
            {draw(own)}
            {Foot.Marks && <Foot.Marks {...{ items: own, times, rested }} at={(at += own.length) - own.length} />}
          </section>
        );
      })}
      <Foot {...way} />
      {bar && times.length > 0 && items.length > 0 && createPortal(<HereYears {...years} />, bar)}
    </div>
  );
}
MoreYears.jumps = true;

/**
 * What a chapter is headed by: the time its first talk is in (the time asked for may have no talks, a month
 * especially), and how many talks it holds. Where the list landed in a month, the chapter goes on to the
 * year's end and holds more than that month: it says no count, for none would be true.
 * length: 4 for a year, 7 for a month
 */
function chapterOf(own, length, times, words) {
  const time = own[0].published.slice(0, length);
  if (length > 4) return { time, count: null };
  const { count } = times.find(({ key }) => key === time);
  return { time, count: count === 1 ? words.list.one : say(words.more.items, { n: count }) };
}

/** The years at a chapter's own name. own: the talks in it, whose first month it offers unless another of them is being looked at */
function ChapterYears({ words, times, link, reading, own, children }) {
  const opens = useOpens();
  const month = useMonth(reading, opens.isOpen);
  const read = own.some(({ published }) => published.startsWith(month)) ? month : own[0].published.slice(0, 7);
  return <OpensYears {...{ words, times, link, read, opens }}>{children}</OpensYears>;
}

/** The year one is in, in the bar. How it opens there is the bar's own, if it says so */
function HereYears({ words, times, link, reading }) {
  const Here = useBarContext().Bar.Years ?? Years;
  const read = useMonth(reading);
  return (
    <Here {...{ words, times, link, read }} className="more-years__here t-statement-s" said={say(words.more.from, { time: timeInWords(read) })}>
      {read.slice(0, 4)}
    </Here>
  );
}

const Years = (props) => <OpensYears {...props} opens={useOpens()} />;

/** A year's name as a button, and what it opens under it: every year. said: what is read aloud before it;  opens: useOpens' */
function OpensYears({ words, times, link, read, className, said, opens, children }) {
  const { whole, button, isOpen, turn, close } = opens;
  const id = useId();
  // Opened low on the screen, it comes wholly into sight
  useEffect(() => {
    if (isOpen) whole.current.querySelector('.years-panel').scrollIntoView({ block: 'nearest' });
  }, [whole, isOpen]);
  return (
    <span className="more-years__open" ref={whole}>
      <button type="button" className={className} ref={button} aria-expanded={isOpen} aria-controls={id} onClick={turn}>
        {said && <span className="visually-hidden">{said}. </span>}
        {children}
        <span data-becomes="sign"><PenIcon name="down" /></span>
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <YearsPanel id={id} open={isOpen} {...{ words, times, link, read }} onGone={close} />
    </span>
  );
}
