import { useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { EveryWord } from './EveryWord.jsx';
import { PLACES_WIDE } from './placesWide.js';
import { SearchField } from './SearchField.jsx';
import { SearchMenu } from './SearchMenu.jsx';
import { useFromSeen } from './useFromSeen.js';
import { useHintComes } from './useHintComes.js';
import { SubjectWords } from './SubjectWords.jsx';
import { quickWords } from './quickWords.js';
import { useOpensUnseen } from './useOpensUnseen.js';
import { useSearchInUse } from './useSearchInUse.js';
import { useWordsThatFit } from './useWordsThatFit.js';
import '../look.css';
import './search-rise.css';

/** What moves as the pill gets another width, or goes up; and what the scroll draws together as it goes into the bar (search-rise.css). */
const MOVES = {
  ':scope': ['translate'],
  '.search-rise__glass': ['scale'],
  '.search-rise__glass > span::before': ['translate'],
  '.search-rise__line': ['translate', 'clipPath'],
  '.search-rise__stop': ['translate'],
  '.search-rise__said': ['translate', 'opacity'],
  '.search-rise__every': ['translate'],
  '.search-rise__every::before': ['opacity'],
  '.search-rise__every .pen-icon': ['opacity'],
};

/**
 * The head's search: one pill, which holds the field and "Every subject". At the press the title goes, and
 * the whole dawn, the pill and the words in the mist with it, rises into its place as one; in the room that opens
 * under the words, more of them come (SearchRise.More). The films stay where they are.
 * "Every subject" lets the pill's own glass grow down into a menu of them, and get wider for what is in one of the five places
 * (SearchMenu). Its first line stays the pill's: what is typed there folds the menu.
 * Everything in it is there all the time, so a press halfway turns it from where it is.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function SearchRise({ words, index, search, choose, places, one, stands, hint, openAll, every, carry, field, finding, held, hold, begin, close }) {
  const root = useRef(null);
  const said = useRef(null);
  useHintComes(said, hint);
  const inUse = held || finding;
  // What is found goes first, then the pill comes down with everything else
  const open = inUse || search.finds;
  const still = useOpensUnseen(root, open);
  const hasMenu = Boolean(every?.isOpen);
  const isWide = hasMenu && Boolean(every.place);
  // Open already, it gets wider or narrower: another pace than as it opens or folds
  const [shape, setShape] = useState({ hasMenu, isWide, widens: false });
  if (shape.hasMenu !== hasMenu || shape.isWide !== isWide) setShape({ hasMenu, isWide, widens: hasMenu && shape.hasMenu });
  useFromSeen(root, MOVES, `${open} ${hasMenu} ${isWide}`);

  // How far from its middle "Every subject" begins: from there it goes to where the bar has it (search-rise.css)
  useLayoutEffect(() => {
    const el = root.current;
    const every = el.querySelector('.search-rise__every');
    const watch = new ResizeObserver(() => {
      // Not drawn, it stands nowhere: this is told again once it has a size
      if (!every.offsetParent) return;
      const begins = every.offsetParent.offsetLeft + every.offsetLeft + every.firstElementChild.offsetLeft;
      el.style.setProperty('--own-word', `${Math.round(begins - el.offsetWidth / 2)}px`);
    });
    [el, every].forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  }, []);

  // It comes down more quickly than the sky does as a subject is left
  const within = places.some((place) => place.isOpen);
  const [used, setUsed] = useState(false);
  const isUsed = open || (used && !within);
  if (used !== isUsed) setUsed(isUsed);

  // What was written goes by light as the search is closed; the field itself is empty at once
  const [last, setLast] = useState('');
  if (finding && last !== search.q) setLast(search.q);

  // The focus opens it, but not as it returns, from a word, the ×, or another window. A press opens it as it
  // is let go: else the pill would leave from under the finger
  const quiet = useRef(false);
  const leave = ({ back, isEscape }) => {
    if (!isEscape || held) close();
    if (!back) return;
    quiet.current = true;
    field.current.focus({ preventScroll: true });
  };
  useSearchInUse({ field, on: inUse && !search.q?.trim(), close: leave });

  const press = () => {
    const y = window.scrollY;
    quiet.current = false;
    hold(true);
    begin();
    if (y) glideToTop(root.current.closest('[data-part="find"]').parentElement, y);
  };

  return (
    <div
      ref={root}
      className={cx('search-rise', open && 'is-open', inUse && 'is-in-use', used && 'is-used', every?.isShown && 'shows-menu', hasMenu && 'has-menu', isWide && 'is-wide', shape.widens && 'widens', search.q && 'is-written')}
      style={{ '--places-wide': `${PLACES_WIDE.open}px` }}
      data-grows=""
      data-arrived={still ? 'still' : undefined}
      onFocus={(e) => {
        if (e.target !== field.current) return;
        if (!quiet.current) hold(true);
        quiet.current = false;
      }}
      onBlur={(e) => {
        // The window has lost it, not the field
        quiet.current = e.target === field.current && document.activeElement === field.current;
      }}
    >
      <span className="search-rise__glass" aria-hidden="true">
        <span />
        <span />
      </span>
      <div className="search-rise__line" onPointerDown={() => (quiet.current = true)}>
        <SearchField
          ref={field}
          {...{ words, choose }}
          search={{
            ...search,
            type: (q) => {
              hold(true);
              search.type(q);
            },
          }}
          subject={one}
          open={finding}
          stops={false}
          stands={stands}
          placeholder={stands && one ? (hint ?? words.search.within) : ''}
          onOpen={press}
          onClose={close}
          className="search-rise__field"
        />
      </div>
      <button type="button" className="search-rise__stop" aria-label={words.search.stop} inert={!inUse} onClick={(e) => leave({ back: !e.detail })}>
        <PenIcon name="close" />
      </button>
      <div className="search-rise__rest">
        <span className="search-rise__said t-body" aria-hidden="true">
          {!((finding || stands) && one) && (
            <span className="search-rise__hint" ref={said}>
              <span className="search-rise__short">{hint ? words.search.within : words.search.placeholderShort}</span>
              <span className="search-rise__long">{hint ?? words.search.placeholder}</span>
            </span>
          )}
          {!one && <span className="search-rise__gone">{last}</span>}
        </span>
        <span className="search-rise__every" inert={open}>
          <EveryWord words={words} onClick={openAll} isOpen={every?.isOpen} />
        </span>
      </div>
      {every?.isShown && <SearchMenu bar={root} {...{ every, carry, words, index, search, choose }} />}
    </div>
  );
}
SearchRise.over = 'title';
SearchRise.root = 'search-rise-root';
SearchRise.saysEvery = true;
SearchRise.goesUp = true;
SearchRise.opens = true;
SearchRise.More = MoreWords;

/** More of the words, in the room that opens under the tags: as many as stand in one line, "Every subject" last.
    said: how many of `first` the tags say already */
function MoreWords({ first, words, said, openAll, every, finding, held }) {
  const line = useRef(null);
  const subjects = quickWords({ first: first.slice(said), words });
  // A subject chosen on the sheet ends the search, and this word goes: the keyboard goes on to the same word in the pill
  const open = (e) => {
    const head = e.currentTarget.closest('[data-part="find"]');
    openAll(e);
    if (every) return;
    document.querySelector('dialog:modal')?.addEventListener('close', () => {
      if (line.current?.closest('[inert]')) head.querySelector('.search-rise__every button')?.focus({ preventScroll: true });
    }, { once: true });
  };
  const fit = useWordsThatFit(line, [...subjects, { key: 'every' }], 'every');
  // The room is the places', once they are open under the tags
  const isShown = (held || finding) && !every?.isOpen;
  return (
    <div className="search-rise-more" data-open={isShown || undefined} inert={!isShown}>
      <SubjectWords ref={line} subjects={subjects} role="t-statement-m" fit={fit?.keys ?? []} className="search-rise-more__words">
        <li data-key="every">
          <EveryWord words={words} onClick={open} isOpen={every?.isOpen} />
        </li>
      </SubjectWords>
    </div>
  );
}

/** The page, which has just been brought to its top from `y` px down, is seen to glide there. */
function glideToTop(page, y) {
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (prefersReducedMotion()) return;
  page.animate({ translate: [`0 ${-y}px`, '0 0'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
}
