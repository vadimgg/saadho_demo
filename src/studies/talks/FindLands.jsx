import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { paintingOf } from '../paintings.js';
import { QuietWays } from './QuietWays.jsx';
import { SearchField } from './SearchField.jsx';
import { StayingBar } from './StayingBar.jsx';
import { SubjectWords } from './SubjectWords.jsx';
import { usePlace } from './usePlace.js';
import './find-lands.css';

/**
 * The head of the talks as five painted places, one long view from the valley's day to the night.
 * Pressing one opens it: its painting comes up behind the header and its subjects stand in it, then
 * the tags of the one chosen. Once it has gone by, a ribbon of the painting stays under the header.
 * The places, and what stands in each, are `lands` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindLands({ words, subject, everything, topics, ways, choose, count, search, tools, children }) {
  const places = placesOf(words.lands.places, topics);
  const topic = topics.find((t) => t.open);
  const [stood, open, stand] = usePlace(Boolean(subject));
  const here = places.find((p) => (topic ? p.topics.includes(topic) : p.name === stood));
  const hydrated = useHydrated();

  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  // Searching is the page's once there is a word; the field may be open before that
  const [seeking, setSeeking] = useState(false);
  const finding = seeking || search.q !== null;
  const shown = finding ? null : here;
  const seek = () => {
    setSeeking(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => field.current.focus({ preventScroll: true }));
  };
  const stop = () => {
    setSeeking(false);
    if (search.q !== null) search.close();
  };

  useFocusAlong(head, shown ? `${shown.name}|${subject?.key ?? ''}` : '');

  const enter = (place) => (e) => {
    // Its painting comes from where its strip stood
    const stage = head.current.getBoundingClientRect();
    head.current.style.setProperty('--from', `${Math.round(e.currentTarget.getBoundingClientRect().top - stage.top)}px`);
    open(place.name);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const leaveTo = (place) => {
    choose({ topic: null, tag: null });
    stand(place);
  };
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const all = { ...everything, link: { ...everything.link, onClick: (e) => (everything.link.onClick(e), e.defaultPrevented && stand(null)) } };
  const now = subject?.name ?? shown?.name ?? words.heads.allTalks;
  const ribbon = (here ?? places[1]).painting;

  return (
    <div className={cx('find-lands', finding && 'is-finding')}>
      <div className="find-lands__head" data-part="find" ref={head}>
        {tools}
        <div className={cx('find-lands__whole', shown && 'is-left')} inert={Boolean(shown)}>
          <div className="find-lands__top container">
            <Title is={!shown} className="find-lands__title t-display">{words.heads.title}</Title>
            <SearchField ref={field} {...{ words, search, subject, choose }} open={finding} onClose={stop} className="find-lands__field" />
          </div>
          <ul className="find-lands__view" hidden={finding}>
            {places.map((place) => (
              <li key={place.name} className="find-lands__window" style={framing(place.painting)} data-dark={place.painting.night ? '' : undefined}>
                <Painting {...place} />
                <button type="button" className="find-lands__enter" onClick={enter(place)} data-place={place.name}>
                  <span className="t-heading-l">{place.name}</span>
                  <span className="find-lands__hint t-body-s">{place.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {places.map((place) => {
          const on = place === shown;
          const chosen = on && subject;
          const dark = Boolean(place.painting.night);
          return (
            <div
              key={place.name}
              className={cx('find-lands__place', on && 'is-on')}
              style={framing(place.painting)}
              data-dark={dark ? '' : undefined}
              data-nav={on && dark ? 'dark' : undefined}
              inert={hydrated && !on}
            >
              <Painting {...place} />
              <div className="find-lands__in container">
                <div className="find-lands__bar">
                  {chosen?.isTag ? (
                    <Back words={words} name={topic.name} {...topic.link} />
                  ) : chosen ? (
                    <Back words={words} name={place.name} onClick={() => leaveTo(place.name)} />
                  ) : (
                    <Back words={words} name={words.heads.allTalks} onClick={() => open(null)} />
                  )}
                  <button type="button" className="find-lands__seek" aria-label={words.search.open} onClick={seek}>
                    <PenIcon name="search" />
                  </button>
                </div>
                <div className="find-lands__words" key={chosen?.key ?? 'place'}>
                  <Title is={on} className={cx('find-lands__name', (chosen?.name ?? place.name).length > 16 ? 't-title' : 't-display')}>
                    {chosen?.name ?? place.name}
                  </Title>
                  {chosen ? <SubjectWords subjects={topic.tags} counts backTo={topic.link} /> : <SubjectWords subjects={place.topics} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="find-lands__list container">
        <QuietWays {...{ words, ways, choose }}>
          <button type="button" aria-haspopup="dialog" onClick={openSheet}>
            {words.subjects.every}
            <PenIcon name="down" />
          </button>
        </QuietWays>
        {children}
      </div>
      <StayingBar
        head={head}
        now={now}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onSearch={seek}
        className="find-lands__ribbon"
      >
        <span className="find-lands__painted" style={framing(ribbon)} data-dark={ribbon.night ? '' : undefined} aria-hidden="true">
          <img src={ribbon.src} alt="" decoding="async" />
        </span>
      </StayingBar>
      {hydrated && createPortal(<SubjectSheet controllerRef={sheet} {...{ words, topics, ways, choose, count }} everything={all} />, document.body)}
    </div>
  );
}

/** The places, each with its painting and those of its subjects that have talks. A topic that is in none stands in the first. */
function placesOf(places, topics) {
  const placed = new Set(places.flatMap((p) => p.subjects));
  return places.map(({ subjects, painting, ...place }, i) => ({
    ...place,
    painting: paintingOf(painting),
    topics: [...subjects.map((key) => topics.find((t) => t.key === key)), ...(i ? [] : topics.filter((t) => !placed.has(t.key)))].filter(Boolean),
  }));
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

/** Where a press leads back to: a link when it is another address, else a button. */
function Back({ words, name, ...rest }) {
  const Tag = rest.href ? 'a' : 'button';
  return (
    <Tag {...(!rest.href && { type: 'button' })} {...rest} className="find-lands__back t-body-s">
      <ArrowIcon />
      <span>
        <span className="visually-hidden">{words.heads.back} </span>
        {name}
      </span>
    </Tag>
  );
}

/**
 * Keeps the keyboard with what is on show: when what was pressed has gone from sight, the focus goes
 * to the name it led to, and from the whole view to the place one came back from.
 */
function useFocusAlong(head, view) {
  const before = useRef(view);
  useEffect(() => {
    if (before.current === view) return;
    const from = before.current.split('|')[0];
    before.current = view;
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('[inert]')) return;
    const place = !view && [...head.current.querySelectorAll('[data-place]')].find((el) => el.dataset.place === from);
    (place || head.current.querySelector('h1'))?.focus({ preventScroll: true });
  }, [head, view]);
}
