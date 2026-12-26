import { Marked } from '#components/talks/Marked.jsx';
import { TalkRow } from '#components/talks/TalkRow.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './found-lines.css';

/* What the search finds, one by one. hit: as lib/talks/search.js or said.js gives it. */

/** About how many letters are shown of a text the words were found in. */
const MOST = 110;

/** A talk, and why it was found, where its title doesn't show it. text: { questions, summary } */
export function FoundTalk({ hit: { where, which, marks }, talk, text }) {
  const { words, subject } = useTalksContext();
  const told = { subtitle: talk.subtitle, question: text.questions?.[which], summary: text.summary }[where];
  return (
    <TalkRow talk={talk} title={where === 'title' ? <Marked text={talk.title} marks={marks} /> : undefined}>
      {(where === 'tag' || where === 'topic') && (
        <p className="found-why t-body-s">
          <span>{words.search.about} </span>
          <mark className="marked">{subject(which).name}</mark>
        </p>
      )}
      {told && (
        <p className="found-why t-body-s" lang={langOf(told)}>
          {where === 'question' && <span>{words.search.asked}: </span>}
          <Marked text={told} marks={marks} most={MOST} />
        </p>
      )}
    </TalkRow>
  );
}

/** A moment where it is said: the talk's page opens there. */
export function SaidLine({ hit: { id, at, text, marks, more }, talk, asked }) {
  const { words } = useTalksContext();
  const time = timeOf(at);
  return (
    <article className="said-line arrive">
      <span className="said-line__at t-meta" aria-hidden="true">
        {time}
      </span>
      <a className="said-line__text t-body-s" href={`/talks/${id}?${new URLSearchParams({ t: at, q: asked })}`} lang={langOf(text)}>
        <Marked text={text} marks={marks} most={MOST} />
        <span className="visually-hidden" lang="en">
          {' '}
          {say(words.search.saidAt, { time })} {talk.title}
        </span>
      </a>
      <p className="said-line__talk t-meta">
        <span lang={langOf(talk.title)}>{talk.title}</span>
        {more > 0 && ` · ${say(words.search.moreMoments, { n: more })}`}
      </p>
    </article>
  );
}
