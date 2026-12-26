import { useId, useRef } from 'react';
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
import { useColumns } from './useColumns.js';
import { useOpenTalks } from './useOpenTalks.js';
import './cards-opens.css';

/**
 * The talks as rows, each of which opens where it stands: its film, and all that is told of it, with
 * nothing cut. Any number are open at once, and each folds by its own press. Where there is width for
 * columns each flows on its own, so opening one moves only what is under it.
 * talks, cell: as every list of cards takes them (TalksPage); the newest is a row like the others
 */
export function CardsOpens({ talks, cell }) {
  const list = useRef(null);
  const { open, turn } = useOpenTalks(talks);
  useColumns(list);
  return (
    <div className="cards-opens">
      <TalkList className="cards-opens__list" ref={list} cell={cell}>
        {talks.map((talk, i) => (
          <CardOpens key={talk.id} talk={talk} open={open.has(talk.id)} soon={i < 2} onTurn={turn} />
        ))}
      </TalkList>
    </div>
  );
}
CardsOpens.needsTexts = true;
CardsOpens.allAlike = true;

function CardOpens({ talk, open, soon, onTurn }) {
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
    settle(
      card.current,
      () => {
        onTurn(talk.id);
        if (open) film.stop();
      },
      [],
      { stays: true },
    );
  }

  return (
    <article
      className={cx('card-opens', 'arrive', open && 'is-open')}
      ref={card}
      style={{ '--face': faces[talk.id] / 100 }}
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
          <h2 className={cx('card-opens__title', open ? 't-heading' : 't-statement-s')}>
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
