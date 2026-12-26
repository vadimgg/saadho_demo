import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { paintingOf } from '../paintings.js';
import { QuietWays } from '#sections/Talks/find/QuietWays.jsx';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import { TopBar } from '#sections/Talks/find/TopBar.jsx';
import { useFocusAlong } from '#sections/Talks/find/useFocusAlong.js';
import { usePlaces } from '#sections/Talks/find/usePlaces.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-lands.css';

/**
 * The head of the talks as five painted places, one long view from the valley's day to the night.
 * Pressing one opens it: its painting comes up behind the header, its subjects stand in it and the
 * list has the talks on any of them; then come the tags of the one chosen. Once it has gone by, a
 * ribbon of the painting stays under the header.
 * The places, and what stands in each: usePlaces.js.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindLands({ list, tools, ...given }) {
  const { words, subject, everything, saved, topics, ways, choose, count, search } = given;
  const { places, here, name, inside, back } = usePlaces(given);
  const paintings = words.lands.paintings.map(paintingOf);
  const hydrated = useHydrated();

  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const finding = search.q !== null;
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek(search, field);
  // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
  const begin = () => compact && !finding && seek();
  const shown = finding ? null : here;
  useFocusAlong(head, shown ? `${shown.name}|${subject?.key ?? ''}` : '');

  const enter = (place) => (e) => {
    // Its painting comes from where its strip stood
    const stage = head.current.getBoundingClientRect();
    head.current.style.setProperty('--from', `${Math.round(e.currentTarget.getBoundingClientRect().top - stage.top)}px`);
    place.open();
  };
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const whole = saved?.on ? saved.name : words.heads.title;
  const ribbon = paintings[here ? places.indexOf(here) : 1];

  return (
    <div className={cx('find-lands', finding && 'is-finding')}>
      <div className="find-lands__head" data-part="find" ref={head}>
        {tools}
        <div className={cx('find-lands__whole', shown && 'is-left')} inert={Boolean(shown)}>
          <div className="find-lands__top container">
            <Title is={!shown} className="find-lands__title t-display">{whole}</Title>
            <SearchField ref={field} {...{ words, search, choose }} subject={saved?.on ? saved : (subject ?? here)} open={finding} onOpen={begin} onClose={search.close} className="find-lands__field" />
          </div>
          <ul className="find-lands__view" hidden={finding}>
            {places.map((place, i) => (
              <li key={place.name} className="find-lands__window" style={framing(paintings[i])} data-dark={paintings[i].night ? '' : undefined}>
                <Painting painting={paintings[i]} />
                <button type="button" className="find-lands__enter" onClick={enter(place)} data-opens={place.name}>
                  <span className="t-heading-l">{place.name}</span>
                  <span className="find-lands__hint t-body-s">{place.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {places.map((place, i) => {
          const on = place === shown;
          const title = on ? name : place.name;
          const dark = Boolean(paintings[i].night);
          return (
            <div
              key={place.name}
              className={cx('find-lands__place', on && 'is-on')}
              style={framing(paintings[i])}
              data-dark={dark ? '' : undefined}
              data-nav={on && dark ? 'dark' : undefined}
              inert={hydrated && !on}
            >
              <Painting painting={paintings[i]} />
              <div className="find-lands__in container">
                <TopBar
                  words={words}
                  onNear={search.wake}
                  onSearch={seek}
                  to={on ? back.to : words.heads.allTalks}
                  back={on ? back.link : everything.link}
                  className="find-lands__bar"
                />
                <div className="find-lands__words" key={title}>
                  <Title is={on} className={cx('find-lands__name', title.length > 16 ? 't-title' : 't-display')}>{title}</Title>
                  {on && subject ? <SubjectWords subjects={inside} counts backTo={back.link} /> : <SubjectWords subjects={place.topics} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="find-lands__list container">
        {list(<QuietWays {...{ words, saved, ways, choose }} />)}
      </div>
      <StayingBar
        head={head}
        now={saved?.on ? saved.name : (name ?? words.heads.allTalks)}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
        className="find-lands__ribbon"
      >
        <span className="find-lands__painted" style={framing(ribbon)} data-dark={ribbon.night ? '' : undefined} aria-hidden="true">
          <img src={ribbon.src} alt="" decoding="async" />
        </span>
      </StayingBar>
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, everything, saved, topics, ways, choose, count }} />, document.body)}
    </div>
  );
}

/** How a painting is framed, for the CSS (src/studies/assets/images.yaml says what each is). */
function framing({ position, positionNarrow, focus, night }) {
  const [strip, down] = positionNarrow.split(' ');
  return { '--strip-x': strip, '--strip-y': down, '--window-x': position.split(' ')[0], '--open-at': `${focus.x} ${focus.y}`, ...(night && { '--ground': night }) };
}

const Painting = ({ painting }) => (
  <span className="find-lands__painting" aria-hidden="true">
    <img src={painting.src} alt="" decoding="async" />
  </span>
);

/** The page's one h1 is the name of what is on show. */
const Title = ({ is, children, ...rest }) => {
  const Tag = is ? 'h1' : 'h2';
  return <Tag {...rest} tabIndex={-1}>{children}</Tag>;
};
