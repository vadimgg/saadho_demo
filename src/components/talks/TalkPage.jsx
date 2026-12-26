import { useEffect, useMemo } from 'react';
import { useHydrated } from '#lib/hooks.js';
import { Chip } from '#components/Chip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { island } from '#lib/island.jsx';
import { dayOf, langOf, lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { Film } from './Film.jsx';
import { SaveTalk } from './SaveTalk.jsx';
import { TalksContext } from './TalksContext.js';
import { useTalkFilm } from './useTalkFilm.js';
import './talk-page.css';

/**
 * A talk's own page: its film, its title, what it is about and what is asked in it.
 * talk:  as lib/talks/load.js gives it, with its summary and questions
 * tags:  its subjects: [{ key, name }];  base: the address of the talks
 */
export function TalkPage(props) {
  const { words } = props;
  const context = useMemo(() => ({ words, features: words.features }), [words]);
  return (
    <TalksContext.Provider value={context}>
      <Talk {...props} />
    </TalksContext.Provider>
  );
}

function Talk({ talk, tags, base, words }) {
  // ?t=43: the moment a link leads to
  const hydrated = useHydrated();
  const at = hydrated ? parseInt(new URLSearchParams(window.location.search).get('t'), 10) : NaN;
  const isAt = at >= 0 && at < talk.seconds;
  const film = useTalkFilm(talk, isAt ? at : undefined);
  // &play: from a press on that moment, which was the press to play. Once: not when the page is come back to
  const { play } = film.film;
  useEffect(() => {
    const address = new URL(window.location);
    if (!isAt || !address.searchParams.has('play')) return;
    address.searchParams.delete('play');
    window.history.replaceState(window.history.state, '', address);
    play(at);
  }, [isAt, at, play]);
  return (
    <article className="talk-page container">
      <a className="talk-page__back t-meta" href={base}>
        <ArrowIcon /> {words.talk.back}
      </a>
      <div className="talk-page__main">
        <Film {...film} soon>
          {film.from > 0 && !film.film.on && <span className="talk-page__from t-meta">{say(isAt ? words.talk.playFrom : words.talk.goOnFrom, { time: timeOf(film.from) })}</span>}
        </Film>
        <h1 className="talk-page__title t-title-s" lang={langOf(talk.title)}>{talk.title}</h1>
        {talk.subtitle && <p className="talk-page__subtitle" lang={langOf(talk.subtitle)}>{talk.subtitle}</p>}
        <div className="talk-page__meta t-meta">
          <p>
            {lengthInWords(talk.seconds, words.list)} · {dayOf(talk.published)} · {words.card[talk.language]}
          </p>
          {words.features.save && <SaveTalk talk={talk} />}
        </div>
        {talk.summary && <p className="talk-page__summary" lang={langOf(talk.summary)}>{talk.summary}</p>}
        <div className="talk-page__tags">
          {tags.map(({ key, name }) => (
            <Chip key={key} href={`${base}/on/${key}`}>{name}</Chip>
          ))}
        </div>
      </div>
      {talk.questions && (
        <section className="talk-page__asked" aria-labelledby="asked">
          <h2 className="talk-page__name t-label" id="asked">{words.talk.asked}</h2>
          <ul>
            {talk.questions.map((question) => (
              <li key={question} className="talk-page__question t-statement-s" lang={langOf(question)}>
                <Ornament name="flame" className="talk-page__flame" />
                {question}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

export default island(TalkPage);
