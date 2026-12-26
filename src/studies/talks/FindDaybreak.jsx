import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { paintingOf } from '../paintings.js';
import { QuietWays } from './QuietWays.jsx';
import { SubjectWords } from './SubjectWords.jsx';
import { TopBar } from './TopBar.jsx';
import { useFocusAlong } from './useFocusAlong.js';
import { usePlaces } from './usePlaces.js';
import { useSeek } from './useSeek.js';
import './find-daybreak.css';

/**
 * The head of the talks as one sky from night to morning: the title and the search in the night, the
 * five places in the mist, which becomes the page. Pressing a place is going in: the night comes
 * down, the place's name stands in it and its subjects in the mist; then come the tags of the one
 * chosen. The head never gets shorter than it was, so no film comes under the finger that pressed.
 * The places, and what stands in each: usePlaces.js.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindDaybreak({ list, tools, ...given }) {
  const { words, subject, everything, saved, topics, ways, choose, count, search } = given;
  const { places, here, name, inside, back } = usePlaces(given);
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const finding = search.q !== null;
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek(search, field);
  // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
  const begin = () => compact && !finding && seek();
  const within = !finding && Boolean(here);
  const room = useLeaving(within ? { name, inside, back, counts: Boolean(subject) } : null);
  useFocusAlong(head, within ? `${here.name}|${subject?.key ?? ''}` : '');
  useNightfall(head, within && name);

  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const every = (
    <button type="button" className="find-daybreak__every t-body-s" aria-haspopup="dialog" onClick={openSheet}>
      {words.subjects.every}
      <PenIcon name="down" />
    </button>
  );

  return (
    <div className={cx('find-daybreak', within && 'is-within', finding && 'is-finding')} style={{ '--night': words.daybreak.night }}>
      <div className="find-daybreak__head" data-part="find" ref={head}>
        {tools}
        <div className="find-daybreak__sky" aria-hidden="true">
          <div className="find-daybreak__dawn">
            <img src={paintingOf(words.daybreak.painting).src} alt="" decoding="async" />
          </div>
          <div className="find-daybreak__night" data-nav="dark" />
        </div>

        <div className="find-daybreak__whole" inert={within}>
          <div className="find-daybreak__top container">
            <Title is={!within} className="find-daybreak__title">{saved?.on ? saved.name : words.heads.title}</Title>
            <SearchField ref={field} {...{ words, search, choose }} subject={saved?.on ? saved : (subject ?? here)} open={finding} onOpen={begin} onClose={search.close} className="find-daybreak__field" />
          </div>
          {!finding && (
            <ul className="find-daybreak__places container" data-mist>
              {places.map((place) => (
                <li key={place.name}>
                  <button type="button" className="find-daybreak__place" onClick={place.open} data-opens={place.name}>
                    <span className="find-daybreak__name t-statement-m">{place.name}</span>
                    <span className="find-daybreak__hint t-body-s">{place.hint}</span>
                  </button>
                </li>
              ))}
              <li className="find-daybreak__last">{every}</li>
            </ul>
          )}
        </div>

        {room && (
          <div className="find-daybreak__room" inert={!within}>
            <div className="find-daybreak__top container">
              <TopBar words={words} onNear={search.wake} onSearch={seek} to={room.back.to} back={room.back.link} />
              <Title is className="find-daybreak__title arrive" key={room.name}>{room.name}</Title>
            </div>
            <div className="find-daybreak__inside container" data-mist>
              <SubjectWords key={room.name} subjects={room.inside} counts={room.counts} backTo={room.back.link} className="arrive" />
            </div>
          </div>
        )}

        {/* Without script no place can be opened: each stands with its subjects under it */}
        {!hydrated && !within && (
          <div className="find-daybreak__spelled container">
            {places.map((place) => (
              <section key={place.name}>
                <h2 className="t-statement-m">{place.name}</h2>
                <SubjectWords subjects={place.topics} />
              </section>
            ))}
          </div>
        )}
      </div>
      <div className="find-daybreak__list container">
        {list(
          <>
            {every}
            <QuietWays {...{ words, saved, ways, choose }} />
          </>,
        )}
      </div>
      <StayingBar
        head={head}
        now={saved?.on ? saved.name : (name ?? words.heads.allTalks)}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
      />
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, saved, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}

/** The page's h1 is the name of what is on show (that of a place one has left is hidden with it). A
    long one is set smaller. */
function Title({ is, className, children }) {
  const Tag = is ? 'h1' : 'h2';
  return <Tag className={cx(className, children.length > 16 ? 't-title' : 't-display')} tabIndex={-1}>{children}</Tag>;
}

/** What is there, and once it is gone, what was: so it can fade as it leaves. */
function useLeaving(now) {
  const last = useRef(now);
  useEffect(() => {
    if (now) last.current = now;
  });
  return now ?? last.current;
}

/**
 * Brings the night down as a place opens: the sky follows the words in its mist, so the sun stands
 * as far above the subjects as it stood above the places. Written on the head as `--down`.
 * inside: what is open, or false at the whole
 */
function useNightfall(head, inside) {
  useLayoutEffect(() => {
    const [places, subjects] = head.current.querySelectorAll('[data-mist]');
    head.current.style.removeProperty('--down');
    if (!inside || !subjects) return;
    const top = (el) => el.firstElementChild.getBoundingClientRect().top;
    const follow = () => head.current.style.setProperty('--down', `${Math.max(0, Math.round(top(subjects) - top(places)))}px`);
    const watch = new ResizeObserver(follow);
    follow();
    [head.current, subjects].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [head, inside]);
}
