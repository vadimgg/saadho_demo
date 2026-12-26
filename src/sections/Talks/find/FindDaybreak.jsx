import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { FiltersLine } from './FiltersLine.jsx';
import { StayingBar } from './StayingBar.jsx';
import { SubjectWords } from './SubjectWords.jsx';
import { TopBar } from './TopBar.jsx';
import { useFocusAlong } from './useFocusAlong.js';
import { usePlaces } from './usePlaces.js';
import { useSeek } from './useSeek.js';
import './find-daybreak.css';

/**
 * The head of the talks as one sky from night to morning: the title and the search in the night, the
 * ways to subjects in the mist, which becomes the page. Choosing one is going in: the night comes
 * down, its name stands in it and the subjects near it in the mist. The head never gets shorter than it
 * was, so no film comes under the finger that pressed.
 * Three parts of it are designs of their own: Tags, Search, Filters (`parts`; `menus`, what a study lays
 * over each). What they are given, and what the head promises them: README.md, "Its parts".
 * The rest it is given: README.md.
 */
export function FindDaybreak({ list, tools, parts, menus, ...given }) {
  const { Tags, Search, Filters } = parts;
  const { words, subject, saved, search } = given;
  const { places, here, name, inside, back } = usePlaces(given);
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const filters = useRef(null);
  const [pressed, hold] = useState(false);
  const finding = search.q !== null;
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek(search, field);
  const within = !finding && Boolean(here);
  const held = pressed && !finding && !within;
  const over = held || finding ? Search.over : undefined;
  const room = useLeaving(within ? { name, inside, back, counts: Boolean(subject) } : null);
  useFocusAlong(head, within ? `${here.name}|${subject?.key ?? ''}` : '');
  useNightfall(head, within && name);

  const openAll = (e) => filters.current?.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const one = saved?.on ? saved : (subject ?? here);
  const at = {
    ...given,
    places,
    one,
    openAll,
    field,
    finding,
    held,
    hold,
    seek,
    // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
    begin: () => compact && !finding && seek(),
    close: () => {
      hold(false);
      if (finding) search.close();
    },
  };
  const Inside = Tags.Inside ?? SubjectWords;
  const Line = Filters.Line ?? FiltersLine;

  return (
    <div
      className={cx('find-daybreak', within && 'is-within', held && 'is-held', finding && 'is-finding', Tags.root, Search.root, Filters.root)}
      data-over={over}
      style={{ '--night': words.daybreak.night }}
    >
      <div className="find-daybreak__head" data-part="find" ref={head}>
        {tools}
        <div className="find-daybreak__sky" aria-hidden="true">
          <div className="find-daybreak__dawn">
            <img src={words.daybreak.painting.src} alt="" decoding="async" fetchPriority="high" />
          </div>
          <div className="find-daybreak__night" data-nav="dark" />
        </div>

        <div className="find-daybreak__whole" inert={within}>
          <div className="find-daybreak__top container">
            <Title is={!within} className="find-daybreak__title">{saved?.on ? saved.name : words.heads.title}</Title>
            <div className="find-daybreak__search" data-part="search" data-part-in="under">
              <Search {...at} />
              {menus?.search}
            </div>
          </div>
          {!finding && (
            <div className="find-daybreak__tags container" data-part="tags" data-mist inert={over?.includes('tags')}>
              <Tags {...at} />
              {menus?.tags}
            </div>
          )}
        </div>

        {room && (
          <div className="find-daybreak__room" inert={!within}>
            <div className="find-daybreak__top container">
              <TopBar words={words} onNear={search.wake} onSearch={seek} to={room.back.to} back={room.back.link} />
              <Title is className="find-daybreak__title arrive" key={room.name}>{room.name}</Title>
            </div>
            <div className="find-daybreak__inside container" data-mist>
              <Inside key={room.name} subjects={room.inside} counts={room.counts} backTo={room.back.link} className="arrive" />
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
        <Filters {...at} controllerRef={filters} />
        {list(
          <>
            {menus?.filters && <span data-part="filters" data-part-in="line">{menus.filters}</span>}
            <Line {...at} everySaid={Boolean(Tags.saysEvery)} />
          </>,
        )}
      </div>
      <StayingBar
        head={head}
        now={one?.name ?? words.heads.allTalks}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openAll}
        onNear={search.wake}
        onSearch={seek}
      />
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
 * Brings the night down as something is chosen: the sky follows the words in its mist, so the sun stands
 * as far above the subjects as it stood above the tags. Written on the head as `--down`.
 * inside: what is open, or false at the whole
 */
function useNightfall(head, inside) {
  useLayoutEffect(() => {
    const [tags, subjects] = head.current.querySelectorAll('[data-mist]');
    head.current.style.removeProperty('--down');
    if (!inside || !subjects) return;
    const top = (el) => el.firstElementChild.getBoundingClientRect().top;
    const follow = () => head.current.style.setProperty('--down', `${Math.max(0, Math.round(top(subjects) - top(tags)))}px`);
    const watch = new ResizeObserver(follow);
    follow();
    [head.current, subjects].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [head, inside]);
}
