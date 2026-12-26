import { memo } from 'react';
import { say, timeOf } from '#lib/talks/tell.js';
import { Marked } from './Marked.jsx';
import './said-lines.css';

const NONE = [];

/**
 * What is said in a talk, line by line, each with its time. The page is built with it, words alone, so
 * that it is there without script and for a search engine; the paper it lies on (Said.jsx) takes it from
 * there (linesIn) and draws it again with what can be done with it.
 * language, lines: [[second, words], …]
 * ref:     the list
 * now:     which line is being said, by its number
 * found:   Map(line → where in it a word was found, [[from, to], …]);  looked: { line, n }, the one looked at
 * play:    (second) => void, by a press on a line. Without it the lines are words alone
 * playFrom: what that press does, read aloud ("Play from {time}")
 */
export function SaidLines({ language, lines, ref, now, found, looked, play, playFrom }) {
  return (
    <ol className="said-lines" lang={language} ref={ref}>
      {lines.map(([at, text], i) => (
        <Line key={i} {...{ at, text, play, playFrom }} isNow={i === now} marks={found?.get(i) ?? NONE} looked={looked?.line === i ? looked.n : undefined} />
      ))}
    </ol>
  );
}

const Line = memo(function Line({ at, text, isNow, marks, looked, play, playFrom }) {
  const time = timeOf(at);
  return (
    <li className={isNow ? 'said-line is-now' : 'said-line'} data-at={at} aria-current={isNow || undefined}>
      {play ? (
        <button type="button" className="said-line__at t-meta" aria-label={say(playFrom, { time })} onClick={() => play(at)}>
          {time}
        </button>
      ) : (
        <span className="said-line__at t-meta">{time}</span>
      )}
      {/* The time is the button; a press anywhere on the words does the same, unless it was to choose some of them */}
      <p className="said-line__words t-body-s" onClick={play && (() => window.getSelection().isCollapsed && play(at))}>
        <Marked text={text} marks={marks} at={looked} />
      </p>
    </li>
  );
});

/** The lines the page was built with, from the element that holds them: one list for each language. */
export const linesIn = (element) =>
  [...element.querySelectorAll('.said-lines')].map((list) =>
    [...list.children].map((line) => [Number(line.dataset.at), line.querySelector('.said-line__words').textContent]),
  );
