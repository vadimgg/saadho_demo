import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { paintingOf } from '../paintings.js';
import { DayLine } from './DayLine.jsx';
import { HoursPainting } from './HoursPainting.jsx';
import { QuietWays } from '#sections/Talks/find/QuietWays.jsx';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import { TopBar } from '#sections/Talks/find/TopBar.jsx';
import { useFocusAlong } from '#sections/Talks/find/useFocusAlong.js';
import { useGlide } from './useGlide.js';
import { usePlaces } from '#sections/Talks/find/usePlaces.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-hours.css';

/**
 * The head of the talks as one valley in five hours of its day. Each place is an hour: near it, the
 * light turns to that hour; pressed, the light stays, the sun goes along the day's line to it, and its
 * subjects stand under the line. The five names stay, so the day can be walked through.
 * The hours are `hours` in content/site/talks.yaml, the places usePlaces.js.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindHours({ list, tools, ...given }) {
  const { words, subject, everything, saved, topics, among, ways, choose, count, search } = given;
  const { places, here, name, inside, back } = usePlaces(given);
  const hours = words.hours.paintings.map(paintingOf);
  const hydrated = useHydrated();

  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const finding = search.q !== null;
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek(search, field);
  // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
  const begin = () => compact && !finding && seek();

  // The one under the pointer or the keyboard, while it is
  const [near, setNear] = useState(null);
  const at = here ? places.indexOf(here) : null;
  const lit = near ?? at ?? 0;

  // What is on show and is no place: the reader's own list, or topics of several places together
  const several = !here && among && topics.filter((t) => among.includes(t.key)).map((t) => t.name).join(', ');
  const shown = (saved?.on && saved.name) || name || several || null;
  const view = finding ? '' : shown ? `${here?.name ?? shown}|${subject?.key ?? ''}` : '';
  useFocusAlong(head, view);
  const note = useGlide(head, view);

  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const every = (className) => (
    <button type="button" className={cx('find-hours__every t-body-s', className)} aria-haspopup="dialog" onClick={openSheet}>
      {words.subjects.every}
      <PenIcon name="down" />
    </button>
  );

  return (
    <div className="find-hours" onClickCapture={note}>
      <div className={cx('find-hours__head', finding && 'is-finding')} data-part="find" ref={head}>
        {tools}
        {finding || !shown ? (
          <div className="find-hours__top container">
            <h1 className="find-hours__title t-display" tabIndex={-1}>{words.heads.title}</h1>
            <SearchField ref={field} {...{ words, search, choose }} subject={saved?.on ? saved : (subject ?? here)} open={finding} onOpen={begin} onClose={search.close} className="find-hours__field" />
          </div>
        ) : (
          <div className="container">
            <TopBar words={words} to={back.to} back={back.link} onNear={search.wake} onSearch={seek} className="find-hours__bar">
              <h1 key={shown} className={cx('find-hours__name arrive', shown.length > 16 && 'find-hours__name--long')} tabIndex={-1}>{shown}</h1>
            </TopBar>
          </div>
        )}
        {!finding && (
          <>
            <HoursPainting hours={hours} lit={lit} />
            <div className="find-hours__under container" data-glide>
              <DayLine places={places} at={at} within={Boolean(shown)} onChoose={(i) => (i !== at || subject) && places[i].open()} onNear={setNear}>
                {every()}
              </DayLine>
              {inside.length > 0 && (
                <div className="find-hours__inside arrive" key={topics.find((t) => t.open)?.key ?? here?.name}>
                  <SubjectWords subjects={inside} counts={Boolean(subject)} backTo={back.link} />
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <div className="find-hours__list container" data-glide>
        {list(
          <>
            {!finding && every('find-hours__every--line')}
            <QuietWays {...{ words, saved, ways, choose }} />
          </>,
        )}
      </div>
      <StayingBar
        head={head}
        now={shown ?? words.heads.allTalks}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
        className="find-hours__ribbon"
      >
        <span className="find-hours__sky" aria-hidden="true">
          <img src={hours[at ?? 0].src} alt="" decoding="async" />
        </span>
      </StayingBar>
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, saved, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}
