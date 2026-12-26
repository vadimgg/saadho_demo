import { useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import './month-mala.css';

/** The places a year takes on the thread: its own bead, and one for each month, December first. */
const PLACES = 13;
const placeOf = (month) => PLACES - Number(month.slice(5));

/**
 * All the years on one thread, newest first: a bead for each, and a small one for each of its months that
 * has talks. A finger or a mouse draws the light along it, the arrows and the keyboard take it a month at a
 * time (Page Up and Down a year), and the month it stands on is told over it. Once that is another than
 * the one it rests on, a press on it, or Enter, goes there. A press on a year goes there at once.
 * here:  the month it rests on, "2021-03". Drawn anew (key) when that changes
 * shown: the first and the last month on show in the list, whose beads are warm
 * times, link, goTo: src/sections/Talks/more/README.md
 */
export function MonthMala({ times, link, goTo, here, shown }) {
  const { words } = useTalksContext();
  const months = times.flatMap((year, y) => year.months.map((month) => ({ ...month, along: (y + (placeOf(month.key) + 0.5) / PLACES) / times.length })));
  const rests = Math.max(0, months.findIndex(({ key }) => key === here));
  const [at, setAt] = useState(rests);
  // Where it stood as a finger came down: one that goes on to scroll the page leaves it there
  const before = useRef(rests);
  const { key, count, along } = months[at];
  const name = timeInWords(key);
  const talks = count === 1 ? words.list.one : say(words.more.talks, { n: count });

  const move = (to) => setAt(Math.min(Math.max(to, 0), months.length - 1));
  const under = (e) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    setAt(months.reduce((best, month, i) => (Math.abs(month.along - x) < Math.abs(months[best].along - x) ? i : best), 0));
  };
  const yearOn = (by) => {
    const year = times.findIndex((one) => one.key === key.slice(0, 4)) + by;
    return months.findIndex((month) => month.key === times[Math.min(Math.max(year, 0), times.length - 1)].months[0].key);
  };
  const keys = {
    ArrowRight: () => at + 1,
    ArrowLeft: () => at - 1,
    PageDown: () => yearOn(1),
    PageUp: () => yearOn(-1),
    Home: () => 0,
    End: () => months.length - 1,
  };
  const press = (e) => {
    if (e.key === 'Enter' && at !== rests) goTo(key);
    if (!keys[e.key]) return;
    e.preventDefault();
    move(keys[e.key]());
  };

  return (
    <div className="month-mala" style={{ '--along': along, '--years': times.length }}>
      <div className="month-mala__say">
        <StepButton dir={-1} label={words.more.monthNewer} disabled={at === 0} onClick={() => move(at - 1)} />
        <p className="month-mala__told">
          {at === rests ? (
            <span className="month-mala__month t-heading">{name}</span>
          ) : (
            <a className="month-mala__month month-mala__go t-heading" {...link(key)}>
              {say(words.more.goTo, { time: name })}
            </a>
          )}
          <span className="month-mala__count t-meta">{talks}</span>
        </p>
        <StepButton dir={1} label={words.more.monthOlder} disabled={at === months.length - 1} onClick={() => move(at + 1)} />
      </div>
      <div className="month-mala__held">
        <div
          className="month-mala__string"
          role="slider"
          tabIndex={0}
          aria-label={words.more.months}
          aria-valuemin={1}
          aria-valuemax={months.length}
          aria-valuenow={at + 1}
          aria-valuetext={`${name}, ${talks}`}
          onKeyDown={press}
          onPointerDown={(e) => {
            if (e.button) return;
            before.current = at;
            e.currentTarget.setPointerCapture(e.pointerId);
            under(e);
          }}
          onPointerMove={(e) => e.buttons && under(e)}
          onPointerCancel={() => setAt(before.current)}
        >
          <span className="month-mala__thread">
            <Ornament name="rule-l" stretch />
          </span>
          {times.map((year, i) => (
            <span className="month-mala__bead month-mala__bead--year" key={year.key} style={{ '--at': (i + 0.5 / PLACES) / times.length }}>
              <Ornament name="bead" />
            </span>
          ))}
          {months.map((month) => (
            <span className={cx('month-mala__bead', month.key <= shown[0] && month.key >= shown[1] && 'is-on')} key={month.key} style={{ '--at': month.along }}>
              <Ornament name="bead" />
            </span>
          ))}
          <span className="month-mala__light">
            <Ornament name="bead" />
          </span>
        </div>
        <ol className="month-mala__years" aria-label={words.more.years}>
          {times.map((year) => (
            <li key={year.key} className="month-mala__year">
              <a className="month-mala__name t-meta" {...link(year.key)} aria-current={year.key === here.slice(0, 4) ? 'true' : undefined} aria-label={year.at ? year.key : `${year.key}, ${words.more.newest}`}>
                <span className="month-mala__whole">{year.key}</span>
                <span className="month-mala__short">’{year.key.slice(2)}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
