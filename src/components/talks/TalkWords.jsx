import { MoreLink } from '#components/MoreLink.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { langOf } from '#lib/talks/tell.js';
import { useTalksContext } from './TalksContext.js';
import './talk-words.css';

/* What a card says of a talk besides its title. */

/** Its subjects, as links. */
export function TalkSubjects({ talk }) {
  const { subject } = useTalksContext();
  return (
    <p className="talk-subjects t-body-s">
      {talk.tags.map((key) => {
        const { name, link } = subject(key);
        return (
          <a key={key} {...link}>
            {name}
          </a>
        );
      })}
    </p>
  );
}

/** A question asked in it, by its flame. */
export function TalkQuestion({ question }) {
  const { words } = useTalksContext();
  return (
    <p className="talk-question t-statement-s" lang={langOf(question)}>
      <Ornament name="flame" className="talk-question__flame" />
      <span className="visually-hidden">{words.card.asked}: </span>
      <span className="cut">{question}</span>
    </p>
  );
}

/** On to its page. second: where its title, beside this, is a link too (MoreLink) */
export function TalkOnward({ talk, label, second }) {
  return (
    <MoreLink
      className="talk-onward"
      href={`/talks/${talk.id}`}
      second={second}
      label={
        <span>
          {label}
          <span className="visually-hidden">: {talk.title}</span>
        </span>
      }
    />
  );
}
