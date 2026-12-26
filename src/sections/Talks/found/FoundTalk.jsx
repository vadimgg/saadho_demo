import { Fragment, useId } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { TalkRow } from '#components/talks/TalkRow.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './found-talk.css';

/**
 * A talk that was found, and where: always one line under its title that begins with the place ("In
 * the title", "Said at 4:12") and quotes what was found there, and under it, in few words, the other
 * places. The title's link is described by both.
 * hit:  { places, text } as useFound gives them, the place to tell first
 * most: about how many letters of a text are quoted
 */
export function FoundTalk({ hit: { places, text }, talk, asked, most }) {
  const { words } = useTalksContext();
  const id = useId();
  const [place, ...others] = places;
  const inTitle = places.find(({ where }) => where === 'title');
  const more = place.kind === 'said' ? place.more : 0;
  return (
    <TalkRow talk={talk} title={inTitle && <Marked text={talk.title} marks={inTitle.marks} />} describedBy={id}>
      <div className="found-at" id={id}>
        <Place {...{ place, talk, text, asked, most }} />
        {(others.length > 0 || more > 0) && (
          <p className="found-at__also t-meta">
            {words.found.also.begin}{' '}
            {[...(more ? [{ kind: 'more', more }] : []), ...others].map((other, i) => (
              <Fragment key={other.kind}>
                {i > 0 && ', '}
                <Also {...{ other, talk, asked }} />
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </TalkRow>
  );
}

/** The moment in the film: the talk's page opens there and plays. */
const momentOf = (talk, at, asked) => `/talks/${talk.id}?${new URLSearchParams({ t: at, q: asked, play: '' })}`;

/** The strongest place, with what was found there. */
function Place({ place, talk, text, asked, most }) {
  const { words, subject } = useTalksContext();
  const { kind, where, which, marks, also } = place;
  if (kind === 'said') {
    return (
      <p className="t-body-s">
        <a className="found-at__moment" href={momentOf(talk, place.at, asked)}>
          <span className="found-at__name">
            <PlayIcon />
            {say(words.found.at.said, { time: timeOf(place.at) })}:
          </span>{' '}
          <span lang={langOf(place.text)}>
            <Marked text={place.text} marks={marks} most={most} />
          </span>
        </a>
      </p>
    );
  }
  const quoted = { subtitle: talk.subtitle, question: text.questions?.[which], summary: text.summary }[where];
  return (
    <p className="t-body-s">
      <span className="found-at__name">
        {words.found.at[kind]}
        {where !== 'title' && ':'}
      </span>{' '}
      {kind === 'subject' && (
        <>
          <Marked text={subject(which).name} marks={marks} />
          {/* The word that led to it, where it is another one */}
          {also && <span lang={langOf(also.text)}>, <Marked text={also.text} marks={also.marks} /></span>}
        </>
      )}
      {quoted && (
        <span lang={langOf(quoted)}>
          <Marked text={quoted} marks={marks} most={most} />
        </span>
      )}
    </p>
  );
}

/** One of the other places, in a few words. */
function Also({ other: { kind, at, more }, talk, asked }) {
  const { also } = useTalksContext().words.found;
  const times = more === 1 ? also.once : say(also.times, { n: more });
  if (kind === 'more') return times;
  if (kind !== 'said') return also[kind];
  return (
    <>
      <a className="found-at__moment found-at__moment--small" href={momentOf(talk, at, asked)}>
        {say(also.said, { time: timeOf(at) })}
      </a>
      {more > 0 && ` ${also.and} ${times}`}
    </>
  );
}
