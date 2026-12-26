import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { isPlainClick } from '#lib/links.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { paintingOf } from '../paintings.js';
import { QuietWays } from '#sections/Talks/find/QuietWays.jsx';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import { useFocusKept } from './useFocusKept.js';
import { useMadeRoom } from './useMadeRoom.js';
import { usePlaces } from '#sections/Talks/find/usePlaces.js';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import './find-marks.css';

/**
 * The head of the talks as five signs in gold leaf, one row on the paper. One pressed keeps its gold
 * while the others grow pale, and its subjects come in a row under it, then the tags of the one
 * chosen. The title, the search and the signs stay where they are; only the list makes room.
 * The places, and what is in each: usePlaces.js. Their signs are `marks` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindMarks({ list, tools, ...given }) {
  const { words, subject, everything, saved, topics, among, ways, choose, count, search } = given;
  const { places, here } = usePlaces(given);
  const signs = words.marks.signs.map(paintingOf);
  const topic = topics.find((t) => t.open);
  const hydrated = useHydrated();
  const compact = useMediaQuery(NAV_COMPACT);
  const id = useId();

  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const under = useRef(null);
  const finding = search.q !== null;
  const seek = useSeek(search, field);
  // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
  const begin = () => compact && !finding && seek();

  // Topics of several places together (other heads choose so) stand in the row as a place's would
  const several = !here && among ? topics.filter((t) => among.includes(t.key)) : [];
  const row = here?.topics ?? several;
  const now = (saved?.on && saved.name) || subject?.name || here?.name || several.map((t) => t.name).join(', ');
  useFocusKept(head, here?.name ?? '');
  useMadeRoom(under, finding ? null : now);
  // The signs come up one after another once, not each time a search gives them back
  const [arrived, setArrived] = useState(false);

  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  const every = (className) => (
    <button type="button" className={cx('find-marks__every t-body-s', className)} aria-haspopup="dialog" onClick={openSheet}>
      {words.subjects.every}
      <PenIcon name="down" />
    </button>
  );

  return (
    <div className={cx('find-marks', finding && 'is-finding')}>
      {/* Where a phone's head is only the field, a study's menu has a line over it */}
      <div className="find-marks__head container" data-part="find" data-part-in={compact && finding ? 'line' : undefined} ref={head}>
        {tools}
        <h1 className={cx('find-marks__title', saved?.on ? 't-title' : 't-display')} tabIndex={-1}>
          <span>
            {saved?.on ? saved.name : words.heads.title}
            {now && !saved?.on && <span className="visually-hidden">: {now}</span>}
          </span>
        </h1>
        <SearchField ref={field} {...{ words, search, choose }} subject={saved?.on ? saved : (subject ?? here)} open={finding} onOpen={begin} onClose={search.close} className="find-marks__field" />
        <ul className={cx('find-marks__row', here && 'has-open', !arrived && 'is-first')} hidden={finding}>
          {places.map((place, i) => (
            <li key={place.name} style={{ '--i': i }} onAnimationEnd={i === places.length - 1 ? () => setArrived(true) : undefined}>
              <button
                type="button"
                className={cx('find-marks__one', place.isOpen && 'is-on')}
                aria-expanded={place.isOpen}
                aria-controls={`${id}-in`}
                data-opens={place.name}
                onClick={inPlace(place.isOpen ? everything.link.onClick : place.open)}
              >
                <img className="find-marks__sign" src={signs[i].src} alt="" width="240" height="176" decoding="async" />
                <span className="find-marks__name t-heading">
                  <span>{place.name}</span>
                </span>
                <span className="find-marks__hint t-body-s">{place.hint}</span>
              </button>
              {/* Until there is script to open it, and without any */}
              {!hydrated && <SubjectWords subjects={place.topics} className="find-marks__still" />}
            </li>
          ))}
        </ul>
        <div id={`${id}-in`} className="find-marks__in" hidden={finding || !row.length}>
          <SubjectWords key={here?.name} subjects={row.map((one) => ({ ...staying(one), on: one.open }))} backTo={here && { onClick: inPlace(leaving(here)) }} closes className={cx('find-marks__subjects', topic && 'has-chosen')} />
          {topic?.tags.length > 0 && (
            <SubjectWords key={topic.key} subjects={topic.tags.map(staying)} backTo={staying(topic).link} role="t-statement-s" className="find-marks__tags" />
          )}
        </div>
        {!finding && !row.length && every('is-own')}
      </div>
      <div className="find-marks__list container" ref={under}>
        {list(
          <>
            {every('is-in-line')}
            <QuietWays {...{ words, saved, ways, choose }} />
          </>,
        )}
      </div>
      <StayingBar
        head={head}
        sign={here && <img className="find-marks__small" src={signs[places.indexOf(here)].src} alt="" decoding="async" />}
        now={now || words.heads.allTalks}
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

/** A choice made without the page going to its top: what was pressed stays under the hand. */
const inPlace = (press) => (e) => {
  const y = window.scrollY;
  press(e);
  window.scrollTo({ top: y, behavior: 'instant' });
};

/** From a subject, by its own link pressed again, back to its place. */
const leaving = (place) => (e) => {
  if (!isPlainClick(e)) return;
  e.preventDefault();
  place.open();
};

/** A subject whose link is pressed so. */
const staying = (one) => ({ ...one, link: { ...one.link, onClick: inPlace(one.link.onClick) } });
