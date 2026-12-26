import { say, timeInWords } from '#lib/talks/tell.js';
import './years-panel.css';

/**
 * Every year of the list, each its name and how many talks it has, and the months of the one being
 * read. Each is a link to there.
 * read: the month being read, "2021-03";  onGone: called as one is pressed
 * The rest: src/sections/Talks/more/README.md
 */
export function YearsPanel({ id, hidden, words, times, link, read, onGone }) {
  const here = times.find(({ key }) => key === read?.slice(0, 4)) ?? times[0];
  const to = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        onClick(e);
        if (e.defaultPrevented) onGone();
      },
    };
  };
  return (
    <div className="years-panel" id={id} hidden={hidden}>
      <ul className="years-panel__years" aria-label={words.more.years}>
        {times.map(({ key, count, at }) => (
          <li key={key}>
            <a className="years-panel__year" {...to(key)} aria-current={key === here.key ? 'true' : undefined}>
              <span className="t-heading">{key}</span>
              <span className="years-panel__count t-meta">{at ? say(words.more.talks, { n: count }) : words.more.newest}</span>
            </a>
          </li>
        ))}
      </ul>
      {here.months.length > 1 && (
        <>
        <p className="years-panel__of t-meta" id={`${id}-of`}>{say(words.more.yearMonths, { year: here.key })}</p>
        <ul className="years-panel__months" aria-labelledby={`${id}-of`}>
          {here.months.map(({ key }) => (
            <li key={key}>
              <a className="years-panel__month t-body-s" {...to(key)} aria-current={key === read ? 'true' : undefined}>
                <span aria-hidden="true">{timeInWords(key, { short: true })}</span>
                <span className="visually-hidden">{timeInWords(key)}</span>
              </a>
            </li>
          ))}
        </ul>
        </>
      )}
    </div>
  );
}
