import { useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { isPlainClick } from '#lib/links.js';
import { langOf, metaOf, say } from '#lib/talks/tell.js';
// Where in each still the face is, in % of the way across
import faces from './faces.json';
import { settle } from './settle.js';
import './cards-opens.css';

/**
 * The talks as rows, one of which stands open: its film, and all that is told of it, with nothing cut.
 * A press on another opens that one where it stands, over both columns, and folds this one.
 * The newest is open at first.
 * talks, lead: as every list of cards takes them (TalksPage)
 */
export function CardsOpens({ talks, lead }) {
  // undefined: nothing has been pressed yet
  const [pressed, setPressed] = useState();
  const open = pressed === undefined && lead ? talks[0]?.id : pressed;

  const turn = (card, id) => {
    const other = card.parentElement.querySelector('.is-open');
    settle(card, () => setPressed(id), other && other !== card ? [other] : []);
  };
  return (
    <TalkList className="cards-opens">
      {talks.map((talk, i) => (
        <CardOpens key={talk.id} talk={talk} at={i} open={talk.id === open} soon={!i} onTurn={turn} />
      ))}
    </TalkList>
  );
}
CardsOpens.needsTexts = true;

function CardOpens({ talk, at, open, soon, onTurn }) {
  const { words } = useTalksContext();
  const about = useId();
  const card = useRef(null);
  const button = useRef(null);
  const { film, ...place } = useTalkFilm(talk);
  const { summary, questions = [] } = talk;
  const asked = questions.slice(0, summary ? 1 : 2);

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open) button.current.focus({ preventScroll: true });
    onTurn(card.current, open ? null : talk.id);
    if (open) film.stop();
  }

  return (
    <article
      className={cx('card-opens', 'arrive', open && 'is-open')}
      ref={card}
      // In two columns the open one takes a line of its own: before its left neighbour, so it opens on the
      // line it stood on and leaves no hole
      style={{ '--face': faces[talk.id] / 100, '--at': at * 2, '--at-wide': open ? (at - (at % 2)) * 2 - 1 : at * 2 }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.stopPropagation();
        turn();
      }}
    >
      <div className="card-opens__film" data-settle="film" inert={!open}>
        <Film film={film} {...place} soon={soon} />
      </div>
      <div className="card-opens__text" data-settle="words">
        <div className="card-opens__head">
          <h2 className={open ? 't-heading' : 't-statement-s'}>
            <a
              href={`/talks/${talk.id}`}
              lang={langOf(talk.title)}
              onClick={(e) => {
                // A hand on a row opens it; the keyboard (no click of a hand, so detail is 0) follows the link
                if (open || !e.detail || !isPlainClick(e)) return;
                e.preventDefault();
                turn();
              }}
            >
              {talk.title}
            </a>
          </h2>
          <button type="button" className="card-opens__turn" ref={button} aria-expanded={open} aria-controls={about} onClick={turn}>
            <PenIcon name="down" />
            <span className="visually-hidden">
              {words.card.details} {words.card.detailsOf}: {talk.title}
            </span>
          </button>
        </div>
        <p className="card-opens__meta t-meta">{metaOf(talk, words.list)}</p>
        <div className="card-opens__more" id={about} hidden={!open}>
          {summary && (
            <p className="card-opens__summary t-body-s" lang={langOf(summary)}>
              {summary}
            </p>
          )}
          {asked.map((question) => (
            <TalkQuestion key={question} question={question} />
          ))}
          <TalkSubjects talk={talk} />
          <TalkOnward talk={talk} label={questions.length > asked.length ? say(words.card.openWithQuestions, { n: questions.length }) : words.card.open} />
        </div>
      </div>
    </article>
  );
}
