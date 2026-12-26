import { useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import faces from './faces.json';
import { settle } from './settle.js';
import './cards-words.css';

/**
 * The talks with what they are about before anything is pressed. The title leads; the picture steps
 * back and melts into the paper, and becomes the whole film when it is pressed. On a phone all but the
 * newest are rows, and one grows to the large card while its film plays.
 * talks, lead: as every list of cards takes them (TalksPage)
 */
export function CardsWords({ talks, lead }) {
  return (
    <TalkList className="cards-words">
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
      style={{ '--face': `${faces[talk.id]}%` }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !film.on) return;
        e.stopPropagation();
        turn(film.stop);
      }}
    >
      <div className="card-words__film" data-settle="film">
        <Film film={{ ...film, play: (from) => turn(() => film.play(from)) }} {...place} soon={soon} />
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
          <p>{metaOf(talk, words.list)}</p>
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
