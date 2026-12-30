import { useEffect, useMemo, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { island } from '#lib/island.jsx';
import { isByKeys } from '#lib/links.js';
import { lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { isTheater, takeMarkOff } from '#lib/talks/theaterMark.js';
import { AskGurudev } from './AskGurudev.jsx';
import { AboutBook } from './about/AboutBook.jsx';
import { AskedInTalk } from './AskedInTalk.jsx';
import { Film } from './Film.jsx';
import { NextCards } from './next/NextCards.jsx';
import { ReadSky } from './read/ReadSky.jsx';
import { useReading } from './read/useReading.jsx';
import { TalksContext } from './TalksContext.js';
import { TheaterSign } from './theater/TheaterSign.jsx';
import { leadsBack, standOnPageOf, stepBack } from './theater/step.js';
import { usePlaying } from './usePlaying.js';
import { useSetting } from './useSetting.js';
import { useSharing } from './useSharing.jsx';
import { useStayingFilm } from './useStayingFilm.js';
import { watchTheWayOver } from './wayOver.js';
import './talk-page.css';

/**
 * A talk's own page: its film, its title, what it is about and what is asked in it.
 * talk:  as lib/talks/load.js gives it, with its summary and questions
 * tags:  its subjects: [{ key, name }];  base: the address of the talks
 * About: the design of what it is about, given all that about/README.md says
 * Read:  the design of reading what is said, given all that read/README.md says
 * PlayFace: an optional drawing for the reader's play button, so it can change while the sheet stays open
 * Next:  the design of what comes after it, given all that next/README.md says; forNext: what a study's needs besides
 * AtEnd: another design of what lies on the film's still once it is over (next/README.md); null: nothing. Left out, it is Film's own
 * said:  the languages what is said can be read in: [{ language, isRaw, begins }];  lines: the words, as Astro built them
 * next:  what comes after it, [{ talk, kind, reason }]; none without the feature "next"
 * names: the names of their subjects, by key
 * fullTalk: the longer talk it was cut from, or null
 * ask:   the form for a question, null without the feature "ask"
 */
export function TalkPage(props) {
  const { words, names, base } = props;
  const context = useMemo(
    () => ({ words, features: words.features, subject: (key) => ({ key, name: names[key], link: { href: `${base}/on/${key}` } }) }),
    [words, names, base],
  );
  return (
    <TalksContext.Provider value={context}>
      <Talk {...props} />
    </TalksContext.Provider>
  );
}

function Talk({ talk, tags, said, lines, next, fullTalk, ask, base, words, About = AboutBook, Read = ReadSky, PlayFace, Next = NextCards, AtEnd, forNext }) {
  // The address one came by. Later it may be the one of another talk's theater, over this page (theater/step.js)
  const hydrated = useHydrated();
  const [address, setAddress] = useState(null);
  // It was opened in the theater from another page, which one is to come back to
  const [isPassing, setPassing] = useState(false);
  if (hydrated && address === null) {
    setAddress(window.location.search);
    setPassing(leadsBack());
  }
  // ?t=43: the moment a link leads to
  const link = useMemo(() => new URLSearchParams(address ?? ''), [address]);
  const at = parseInt(link.get('t'), 10);
  const isAt = at >= 0 && at < talk.seconds;
  // &q=: what was searched for, by someone who comes from there
  const q = link.get('q');
  const asked = useMemo(() => (isAt && q ? { q, at } : null), [isAt, q, at]);
  const playing = usePlaying(talk, isAt ? at : undefined);
  const { film, isOn, play } = playing;
  // &play: from a press on that moment, which was the press to play. Once: not when the page is come back to
  useEffect(() => {
    const address = new URL(window.location);
    if (!isAt || !address.searchParams.has('play')) return;
    address.searchParams.delete('play');
    window.history.replaceState(window.history.state, '', address);
    play(at);
  }, [isAt, at, play]);
  const { features } = words;
  const { share, near, panel } = useSharing(talk);
  const isRead = said.length > 0;
  const place = useRef(null);
  const screen = useRef(null);
  const sill = useRef(null);
  const about = useRef(null);
  const body = useRef(null);
  const staying = useStayingFilm({ place, screen, under: body }, playing);
  const filmGiven = { ...playing, stays: staying.film === 'stays' };
  const reading = useReading({
    said,
    built: lines,
    film: filmGiven,
    asked,
    share: features.line ? share : undefined,
    shareTalk: features.share ? share : undefined,
  });
  const withHref = (one) => one && { ...one, href: `${base}/${one.talk.id}` };
  const given = { next: next.map(withHref), fullTalk: withHref(fullTalk), talk, tags, base, words, ...forNext };
  useEffect(watchTheWayOver, []);
  useEffect(() => standOnPageOf(talk.id), [talk.id]);
  const { isAlone, setAlone } = useSetting(Read);
  // The way into reading stands in what the talk is about; a design that has none, because it is on the page itself, comes after it
  const holdsRead = isRead && Boolean(Read.hasDoor);
  const opener = useRef(null);
  // Going into the theater is a press to play: from where the film is. Said at the press, which the player needs
  const goIn = () => {
    if (!playing.isOn) play(film.from);
    else if (!playing.isPlaying) play();
  };
  const drawRead = (Door) => (
    <div className="talk-page__read" data-part="read" data-share-in data-yields={Door ? undefined : 'small'} onPointerEnter={features.share ? near : undefined}>
      <Read {...reading} opener={opener} onEnter={goIn} Door={Door} PlayFace={PlayFace} opens={isTheater(address ?? '')} onClosed={takeMarkOff} onLeave={isPassing ? stepBack : undefined} talk={talk} page={{ film: screen, sill, about, isLow: staying.isLow, isAlone, setAlone }} />
    </div>
  );
  const tools = { talk, share, nearShare: near };
  return (
    <article data-film={staying.film} data-film-low={staying.isLow || undefined} className={cx('talk-page page-entry container', About.root, isRead && Read.root)}>
      <div className="talk-page__top">
        <a className="talk-page__back t-meta" href={base} hidden={isAlone}>
          <ArrowIcon /> {words.talk.back}
        </a>
      </div>
      <div className="talk-page__film" id="film" ref={place} data-part="end">
        <div className="talk-page__screen" ref={screen} data-way-place>
          <Film {...film} AtEnd={AtEnd} soon="first">
            {holdsRead && words.theater && (
              <TheaterSign talk={talk} onPointerEnter={() => opener.current?.near()} onClick={(e) => opener.current?.open(isByKeys(e))} />
            )}
            {!isOn && (
              <span className="talk-page__from t-meta">
                {film.from > 0 ? say(isAt ? words.talk.playFrom : words.talk.goOnFrom, { time: timeOf(film.from) }) : lengthInWords(talk.seconds, words.list)}
              </span>
            )}
          </Film>
        </div>
        <div className="talk-page__sill" ref={sill} />
      </div>
      <div className="talk-page__body" ref={body}>
        <div className="talk-page__about" ref={about} data-part="about" data-share-in hidden={isAlone}>
          <About {...given} tools={tools} film={filmGiven} read={holdsRead ? drawRead : undefined} />
        </div>
        {isRead && !holdsRead && drawRead()}
        {talk.questions && (
          <div className="talk-page__asked" hidden={isAlone}>
            <AskedInTalk questions={talk.questions} words={words.talk} whole />
          </div>
        )}
      </div>
      {next.length > 0 && (
        <div className="talk-page__next" data-part="next" hidden={isAlone}>
          <Next {...given} />
        </div>
      )}
      {ask && <AskGurudev words={words.talk} form={ask} hidden={isAlone} />}
      {panel(playing.second)}
    </article>
  );
}

export default island(TalkPage);
