import { useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { say, timeInWords } from '#lib/talks/tell.js';
import { MoreFoot } from '#sections/Talks/more/MoreFoot.jsx';
import { NewerTalks } from './NewerTalks.jsx';
import { piecesOf } from './piecesOf.js';
import { useReading } from './useReading.js';
import './more-thread.css';

/**
 * The years on a thread down the list's edge, always in sight while the list is. A bead on it stands
 * where one is, between this year and the next, and goes down with the reading. A press on a year goes
 * to its first talk, and one on the thread between, to the month that lies there: a mouse is told which.
 * The list gives the thread a lane of its own, so it lies over nothing.
 * What it is given: src/sections/Talks/more/README.md
 */
export function MoreThread({ draw, ...way }) {
  const { words, talks, first, times, began, link, goTo } = way;
  const list = useRef(null);
  const at = first + Math.max(useReading(list, talks.length), 0);
  const here = Math.max(0, times.findLastIndex((year) => year.at <= at));
  const [hint, setHint] = useState(null);
  const read = talks[at - first]?.published.slice(0, 7);

  return (
    <div className="more-thread">
      <div className="more-thread__list" ref={list}>
        <NewerTalks {...way} />
        {piecesOf(talks, began).map(({ key, time, talks: own }) => (
          <section key={key} aria-label={time ? timeInWords(time) : undefined}>
            {draw(own)}
          </section>
        ))}
        <MoreFoot {...way} />
      </div>
      {times.length > 0 && (
        <nav className="more-thread__lane" aria-label={words.more.years}>
          <ol className="more-thread__years arrive" style={{ '--years': times.length, '--here': here, '--through': (at - times[here].at) / times[here].count }}>
            {times.map(({ key, at: before }, i) => (
              <li key={key} className="more-thread__stretch">
                <a className="more-thread__year t-meta" {...link(key)} aria-current={i === here ? 'true' : undefined}>
                  {key}
                  {!before && <span className="visually-hidden">, {words.more.newest}</span>}
                  {i === here && read && <span className="visually-hidden">. {say(words.more.from, { time: timeInWords(read) })}</span>}
                </a>
                {/* The keyboard goes by the years */}
                <button
                  type="button"
                  tabIndex={-1}
                  className="more-thread__line"
                  aria-hidden="true"
                  onClick={(e) => goTo(monthUnder(e, times[i]))}
                  onPointerMove={(e) => e.pointerType === 'mouse' && setHint(monthUnder(e, times[i]))}
                  onPointerLeave={() => setHint(null)}
                >
                  <span className="more-thread__thread">
                    <Ornament name="rule-l" stretch="down" />
                  </span>
                  {hint?.startsWith(key) && <span className="more-thread__hint t-body-s arrive">{timeInWords(hint)}</span>}
                </button>
              </li>
            ))}
            <li className="more-thread__bead" aria-hidden="true">
              <Ornament name="bead" />
            </li>
          </ol>
        </nav>
      )}
    </div>
  );
}
MoreThread.jumps = true;

/** The month that lies where a year's stretch of the thread is pointed at: as far through its talks. */
function monthUnder({ clientY, currentTarget }, { at, count, months }) {
  const { top, height } = currentTarget.getBoundingClientRect();
  const through = Math.min(Math.max((clientY - top) / height, 0), 0.999);
  return months.findLast((month) => month.at <= at + Math.floor(through * count)).key;
}
