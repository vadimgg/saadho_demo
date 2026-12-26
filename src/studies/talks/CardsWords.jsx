import { useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { inHindiLetters, langOf, lengthInWords, monthOf, timeOf } from '#lib/talks/tell.js';
import { settle } from './settle.js';
import './cards-words.css';

/**
 * The talks with what they are about before anything is pressed. The words lead, and the film stands
 * whole beside them: three of its sides are a film's, and the one its words stand by grows out of the
 * paper. On a phone the newest has its words under its film, the others are rows, and one of them grows
 * to the large card while its film plays.
 * talks, lead, cell: as every list of cards takes them (TalksPage)
 */
export function CardsWords({ talks, lead, cell }) {
  return (
    <TalkList className="cards-words" lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardWords key={talk.id} talk={talk} large={lead && !i} soon={!i} />
      ))}
    </TalkList>
  );
}
CardsWords.needsTexts = true;

function CardWords({ talk, large, soon }) {
  const { words } = useTalksContext();
  const card = useRef(null);
  const { film, ...place } = useTalkFilm(talk);
  const { summary, questions = [] } = talk;
  const says = summary ?? questions[0];
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);

  // On a phone the row grows to its film and folds after it; elsewhere nothing changes its place
  const grows = () => !large && window.matchMedia('(max-width: 699px)').matches;
  const turn = (change) => {
    if (!grows()) return change();
    const other = card.current.parentElement.querySelector('.card-words--row.has-film');
    settle(card.current, change, other && other !== card.current ? [other] : []);
  };

  return (
    <article
      className={cx('card-words', 'arrive', large ? 'card-words--large' : 'card-words--row', film.on && 'has-film')}
      ref={card}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !film.on) return;
        e.stopPropagation();
        turn(film.stop);
      }}
    >
      <div className="card-words__film" data-settle="film">
        <Film film={{ ...film, play: (from) => turn(() => film.play(from)) }} {...place} soon={soon}>
          {!film.on && (
            <span className="card-words__length t-label" aria-hidden="true">
              {timeOf(talk.seconds)}
            </span>
          )}
        </Film>
      </div>
      <div className="card-words__text" data-settle="words">
        <h2 className={cx('card-words__title', large ? 't-heading-l' : 't-heading')}>
          <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
            {talk.title}
          </a>
        </h2>
        {says && (
          <p className="card-words__says cut t-body-s" lang={langOf(says)}>
            {!summary && `${words.card.asked}: `}
            {says}
          </p>
        )}
        <div className="card-words__foot t-meta">
          <p>
            <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
            {monthOf(talk.published)}
            {inHindi && ` · ${words.list.inHindi}`}
          </p>
          <span className="card-words__open">
            <TalkOnward talk={talk} label={words.card.open} second />
          </span>
          {film.on && (
            <button type="button" className="card-words__shut" onClick={() => turn(film.stop)}>
              <PenIcon name="close" />
              {words.card.closeFilm}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
