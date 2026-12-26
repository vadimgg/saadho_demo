import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useDismiss } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { MoreFoot } from '#sections/Talks/more/MoreFoot.jsx';
import { piecesOf } from './piecesOf.js';
import { NewerTalks } from './NewerTalks.jsx';
import { YearsPanel } from './YearsPanel.jsx';
import { useReading } from './useReading.js';
import './more-years.css';

/**
 * The list as a book with a chapter for each year. A year's name stands over its talks, and the year
 * one is in stays in sight: in the bar under the header, at the end of the line that is there already;
 * where there is no such bar (a laptop's margin says what is on show), the name itself stays at the top
 * of the list. A press on it opens the years, and the months of this one, and one more goes there.
 * What it is given: src/sections/Talks/more/README.md
 */
export function MoreYears({ draw, ...way }) {
  const { words, talks, times, began, link } = way;
  const { bar } = useTalksContext();
  const list = useRef(null);
  const at = useReading(list, talks.length);
  const read = talks[Math.max(at, 0)]?.published.slice(0, 7);
  const years = { words, times, link, read };

  return (
    <div className="more-years" ref={list} data-stays={bar ? 'bar' : 'names'}>
      <NewerTalks {...way} />
      {piecesOf(talks, began, times.length > 0).map(({ key, time, talks: own }) => (
        <section className="more-years__year" key={key} aria-label={time ? timeInWords(time) : undefined}>
          {time && times.length > 0 && (
            <h2 className="more-years__name">
              <Years {...years} read={own.some(({ published }) => published.startsWith(read)) ? read : own[0].published.slice(0, 7)} className="t-title">
                {timeInWords(time)}
              </Years>
              <span className="more-years__rule">
                <Ornament name="rule-l" stretch />
              </span>
              <span className="more-years__count t-meta">{countOf(times, time, words)}</span>
            </h2>
          )}
          {draw(own)}
        </section>
      ))}
      <MoreFoot {...way} />
      {bar && times.length > 0 && read && createPortal(
        <Years {...years} className="more-years__here t-statement-s" said={say(words.more.from, { time: timeInWords(read) })}>{read.slice(0, 4)}</Years>,
        bar,
      )}
    </div>
  );
}
MoreYears.jumps = true;

const countOf = (times, time, words) => {
  const year = times.find(({ key }) => key === time.slice(0, 4));
  const { count } = time.length === 4 ? year : year.months.find(({ key }) => key === time);
  return count === 1 ? words.list.one : say(words.more.talks, { n: count });
};

/** A year's name as a button, and what it opens under it: every year. said: what is read aloud before it */
function Years({ words, times, link, read, className, said, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const whole = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    if (whole.current?.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(whole, open, close);
  // Opened low on the screen, it comes wholly into sight
  useEffect(() => {
    if (open) whole.current.querySelector('.years-panel').scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <span className="more-years__open" ref={whole}>
      <button type="button" className={className} ref={button} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {said && <span className="visually-hidden">{said}. </span>}
        {children}
        <PenIcon name="down" />
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <YearsPanel id={id} hidden={!open} {...{ words, times, link, read }} onGone={() => setOpen(false)} />
    </span>
  );
}
