import { useCallback, useEffect, useMemo, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { Chip } from '#components/Chip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { island } from '#lib/island.jsx';
import { dayOf, langOf, lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { Film } from './Film.jsx';
import { Said } from './Said.jsx';
import { SaveTalk } from './SaveTalk.jsx';
import { TalksContext } from './TalksContext.js';
import { useTalkFilm } from './useTalkFilm.js';
import './talk-page.css';

/**
 * A talk's own page: its film, its title, what it is about and what is asked in it.
 * talk:  as lib/talks/load.js gives it, with its summary and questions
 * tags:  its subjects: [{ key, name }];  base: the address of the talks
 * said:  the languages what is said can be read in: [{ language, isRaw }];  lines: the words, as Astro built them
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

function Talk({ talk, tags, said, lines, base, words }) {
  // ?t=43: the moment a link leads to
  const hydrated = useHydrated();
  const address = hydrated ? window.location.search : '';
  const link = useMemo(() => new URLSearchParams(address), [address]);
  const at = parseInt(link.get('t'), 10);
  const isAt = at >= 0 && at < talk.seconds;
  // &q=: what was searched for, by someone who comes from there
  const q = link.get('q');
  const asked = useMemo(() => (isAt && q ? { q, at } : null), [isAt, q, at]);
  // The second the film is at while it is there, else where it will begin
  const [heard, hear] = useState(null);
  const film = useTalkFilm(talk, isAt ? at : undefined, (second) => hear(Math.floor(second)));
  const { on } = film.film;
  useEffect(() => {
    if (!on) hear(null);
  }, [on]);
  const second = (on ? heard : null) ?? (film.from || null);
  // &play: from a press on that moment, which was the press to play. Once: not when the page is come back to
  const { play } = film.film;
  useEffect(() => {
    const address = new URL(window.location);
    if (!isAt || !address.searchParams.has('play')) return;
    address.searchParams.delete('play');
    window.history.replaceState(window.history.state, '', address);
    play(at);
  }, [isAt, at, play]);
  const playFrom = useCallback(
    (from) => {
      hear(from);
      play(from);
    },
    [play],
  );
  return (
    <article className={cx('talk-page container', (said.length > 0 || talk.questions) && 'talk-page--beside')}>
      <a className="talk-page__back t-meta" href={base}>
        <ArrowIcon /> {words.talk.back}
      </a>
      <div className="talk-page__body">
        <div className="talk-page__main">
          <div className="talk-page__film">
            <Film {...film} soon>
              {film.from > 0 && !on && <span className="talk-page__from t-meta">{say(isAt ? words.talk.playFrom : words.talk.goOnFrom, { time: timeOf(film.from) })}</span>}
            </Film>
          </div>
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
        {said.length > 0 && <Said {...{ said, second, asked }} built={lines} isOn={on} play={playFrom} />}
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
      </div>
    </article>
  );
}

export default island(TalkPage);
