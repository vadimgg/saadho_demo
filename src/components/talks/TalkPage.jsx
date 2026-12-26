import { useMemo } from 'react';
import { Chip } from '#components/Chip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { island } from '#lib/island.jsx';
import { dayOf, langOf, lengthInWords } from '#lib/talks/tell.js';
import { Film } from './Film.jsx';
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
  const film = useTalkFilm(talk);
  return (
    <article className="talk-page container">
      <a className="talk-page__back t-meta" href={base}>
        <ArrowIcon /> {words.talk.back}
      </a>
      <div className="talk-page__main">
        <Film {...film} soon />
        <h1 className="talk-page__title t-title-s" lang={langOf(talk.title)}>{talk.title}</h1>
        {talk.subtitle && <p className="talk-page__subtitle" lang={langOf(talk.subtitle)}>{talk.subtitle}</p>}
        <p className="talk-page__meta t-meta">
          {lengthInWords(talk.seconds, words.list)} · {dayOf(talk.published)} · {words.card[talk.language]}
        </p>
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
