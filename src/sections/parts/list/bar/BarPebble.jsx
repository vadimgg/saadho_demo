import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Still } from '#components/Still.jsx';
import { useBarContext, useListContext } from '#components/ListContext.js';
import { PHONE } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { useLeave, useMediaQuery } from '#lib/hooks.js';
import { useNavGives, useNavPlace } from '#nav/useNavGives.js';
import { ON, useFoldsAsOneGoes } from '../find/useFoldsAsOneGoes.js';
import { useGoneBy } from '../find/useGoneBy.js';
import { PebbleField } from './PebbleField.jsx';
import { PebbleSubjects } from './PebbleSubjects.jsx';
import { PebbleWays } from './PebbleWays.jsx';
import { PebbleWords } from './PebbleWords.jsx';
import { PebbleYears } from './PebbleYears.jsx';
import { useHeldPage } from './paperRoom.js';
import { usePebbleShape } from './usePebbleShape.js';
import { useMonth } from './useReading.js';
import '../look.css';
import './bar-pebble.css';

/** How much of the head must be in sight again before the pebble is gone, in px. */
const BACK = 24;
/** …and of the head's own field, while what is found stands there: the words searched for are always to be seen in one of the two. */
const FIELD = { within: 'input[type="search"]', early: 24, back: 44 };

/** `subjectsWord`: what a design says where the subjects are not chosen, in the place of "Every subject" (a study: "Subjects") */
const saysAs = (words, one) => (one ? { ...words, subjects: { ...words.subjects, every: one }, bar: { ...words.bar, subjects: one } } : words);

const PAGES = { years: PebbleYears, subjects: PebbleSubjects, ways: PebbleWays };

/**
 * What stays at hand once the head has gone by: a small pebble of paper in the header's own line (where the site's
 * links stand there, on the header's lower edge), with the search, the year one is in, the subject, the language and
 * the length. Each opens the pebble itself, and it is one paper all the while: it grows from the pebble's shape into the
 * paper's, round the words, which stay where they are; from the one to the other it changes shape without closing; and it
 * folds back the same way. The page behind stays as it is.
 *   years     every year, its months, a few of its films (PebbleYears)
 *   subjects  every subject (PebbleSubjects); it says `data-small` while a smaller paper is enough for it
 *   ways      the language and the length (PebbleWays)
 *   search    no paper: the pebble only gets wider. The words give way to the field behind the magnifier (PebbleField).
 *             What is found stands in the page (useFindsPlace). As one goes on into it, the pebble folds to the words
 *             that are searched for
 * The others are each one component, exchanged in PAGES alone. The paper takes its height, whatever it is, and follows
 * it while it grows; longer than the paper may be (--room), it scrolls in a part it marks `data-scrolls`. It is given
 *   words, given, way, month   the words, what the head is given, the way to other times, the month one is in
 *   chosen(press)              a choice: the list begins anew under the header
 *   fold(by)                   folds the paper
 * and marks what the keyboard begins at with `data-first`.
 * A head may hand it what it has as one goes past it (`takes`, find/README.md, "From the head into the bar"): then it is
 * the head's own field, which has become as wide as this and stands in its place, and the year, the subject, the language
 * and the length come one by one, as the line that says each in the page has gone by. For another head it comes by light, once that has gone by.
 * It has all this by itself (`opens`), so of what the head gives it (find/README.md, "The bar that stays") it takes only
 * where the head is, and what is on show.
 */
export function BarPebble({ head, instead, away, now, change, takes, pages: another, lacks = [], subjectsWord }) {
  // A design may give another page for one of them (a study: `pages={{ subjects: Page }}`); the page's own are PAGES
  const pages = another ? { ...PAGES, ...another } : PAGES;
  const { words, picture, look } = useListContext();
  const { head: given, way, reading } = useBarContext();
  const place = useNavPlace();
  const isPhone = useMediaQuery(PHONE);
  const whole = useRef(null);
  const [open, setOpen] = useState(null);
  // How often each was opened: its page is drawn anew every time, and stays as it was while it folds
  const [drawn, setDrawn] = useState({});
  // From one page to another
  const [turns, setTurns] = useState(false);
  // The words it had as it opened
  const [stands, setStands] = useState(null);
  const { search } = given;
  const headGone = useGoneBy(head, { back: BACK, goes: instead });
  const fieldGone = useGoneBy(head, { ...FIELD, is: search.finds && !search.isBars && !takes?.isField });
  const gone = takes?.isField ? Boolean(takes.field) : (search.finds ? search.isBars || fieldGone : headGone) && !away;
  const on = gone || Boolean(open);
  // As the head's own field comes to its place this is there in that moment. Thrown past all of it, it comes by light, with
  // all it says; thrown back, it goes so
  const [last, setComes] = useState(null);
  let comes = last;
  const [wasOn, setWasOn] = useState(on);
  if (wasOn !== on) {
    setWasOn(on);
    const isThrown = takes?.thrown || (on && (takes?.ways || takes?.years));
    comes = !takes?.isField ? null : isThrown ? 'light' : 'there';
    setComes(comes);
  }
  useEffect(() => {
    if (comes !== 'light') return;
    return onceDone(afterTransitions(whole.current, (t) => t.transitionProperty === 'opacity'), () => setComes('there'));
  }, [comes]);
  // The head's own field comes into sight again, by whatever way (the scrollbar, a key): this one gives way to it
  const [wasGone, setWasGone] = useState(gone);
  if (wasGone !== gone) {
    setWasGone(gone);
    if (!gone && (takes?.isField || open === 'search')) setOpen(null);
  }
  // Ended here, it folds at once; the page's step back takes a moment longer
  const [ending, setEnding] = useState(false);
  const [sought, setSought] = useState(search.q);
  if (sought !== search.q) {
    setSought(search.q);
    setEnding(false);
    // …and by the browser's Back it folds too
    if (search.q === null && open === 'search') setOpen(null);
  }
  const written = Boolean(!ending && search.q?.trim());
  const field = open === 'search' ? 'open' : written && !open ? 'says' : null;
  const month = useMonth(reading);
  const goesFar = way.times.length > 0;
  // What was taken off or chosen meanwhile may leave too few talks for years
  if (open === 'years' && !(goesFar && month)) setOpen(null);

  // What it says already; the rest of it stands in the page still. While a page is open none of it leaves, wherever a choice takes the list
  const stood = pages[open] && stands;
  // `lacks`: words a design leaves out of the pebble, 'years' and 'ways' (a study: only the subject is left)
  const has = {
    years: !lacks.includes('years') && (!takes || takes.years || Boolean(stood?.years)),
    subjects: true,
    ways: !lacks.includes('ways') && (!takes || takes.ways || Boolean(stood?.ways)),
  };
  // Going by light it keeps its words, and with them its shape, until it can't be seen
  const leaves = comes === 'light' && !on;
  const hasNow = Object.keys(has).filter((one) => has[one]).join(' ');
  const [had, setHad] = useState(hasNow);
  if (!leaves && had !== hasNow) setHad(hasNow);
  const needsLogo = usePebbleShape(whole, { open, field, place, has: had, isDated: Boolean(month), head: takes?.isField ? head : null, fits: takes?.fits });
  // Beside it on a phone there is one round sign, one's own or the one to sign in; opened, it takes all of the line
  useNavGives(isPhone && (on || takes?.near) ? cx('word', open && 'end', needsLogo && 'logo') : null);
  useHeldPage(whole, Boolean(pages[open]) && isPhone);

  const wordOf = (kind) => whole.current.querySelector(`.pebble__line [data-opens="${kind}"]:not([data-goes] *)`);
  const show = (kind, byKey) => {
    search.wake();
    // In the press itself, or a phone keeps its keyboard down
    flushSync(() => {
      setOpen(kind);
      setTurns(Boolean(pages[open]));
      setStands(has);
      if (pages[kind]) setDrawn({ ...drawn, [kind]: (drawn[kind] ?? 0) + 1 });
    });
    if (kind === 'search') {
      whole.current.querySelector('.pebble-field input').focus({ preventScroll: true });
      return;
    }
    const page = whole.current.querySelector(`.pebble__page[data-kind="${kind}"]`);
    if (byKey) (page.querySelector('[data-first]') ?? page.querySelector('[data-scrolls] a[href], :checked'))?.focus({ preventScroll: true });
  };
  /** by: 'key', and the keyboard goes back to the word that opened it; 'press', 'focus': it has gone elsewhere (useLeave) */
  const fold = (by) => {
    if (open === 'search') return by === 'key' ? stop(by) : rest();
    const within = whole.current.contains(document.activeElement);
    setOpen(null);
    if (by === 'press') document.activeElement.blur();
    else if (within) requestAnimationFrame(() => wordOf(open)?.focus({ preventScroll: true, focusVisible: by === 'key' }));
  };
  /** The field folds: to the words that stand in it, or away */
  const rest = () => {
    setOpen(null);
    if (whole.current.contains(document.activeElement)) document.activeElement.blur();
    if (!written && search.q !== null) search.close();
  };
  /** The search ends, and the page is where it was */
  const stop = (by) => {
    setOpen(null);
    if (search.q !== null) {
      setEnding(true);
      search.close();
    }
    if (by === 'key') requestAnimationFrame(() => wordOf('search').focus({ preventScroll: true, focusVisible: true }));
    else if (whole.current.contains(document.activeElement)) document.activeElement.blur();
  };
  const toggle = (kind) => (e) => (open === kind ? fold(e.detail ? 'press' : 'key') : show(kind, e.detail === 0));
  useLeave(whole, Boolean(open), fold);

  // The reader goes on: the years and the subjects fold away. What is being written stays
  const goesOn = useEffectEvent(fold);
  const again = useFoldsAsOneGoes(pages[open] ? open : null, () => fold('focus'));

  // From the field one goes on into what is found: only by the reader's own hand, for the page moves by itself as that comes
  useEffect(() => {
    if (open !== 'search') return;
    let at = window.scrollY;
    let byHand = false;
    const hand = (e) => {
      byHand ||= !whole.current.contains(e.target);
    };
    const look = () => {
      if (!byHand) at = window.scrollY;
      else if (Math.abs(window.scrollY - at) > ON) goesOn('focus');
    };
    const heard = { wheel: hand, touchmove: hand, scroll: look };
    Object.entries(heard).forEach(([name, hear]) => window.addEventListener(name, hear, { passive: true }));
    return () => Object.entries(heard).forEach(([name, hear]) => window.removeEventListener(name, hear));
  }, [open, search.q, search.finds]);

  /** A choice made here: the list of it begins under the header, and the pebble says it. */
  const chosen = useCallback(
    (press) => {
      press();
      again();
      way.again();
    },
    [way, again],
  );

  // The room a list leaves under the header goes by what hangs there (bar-pebble.css)
  useLayoutEffect(() => {
    if (!place) return;
    const page = document.documentElement;
    page.dataset.bar = 'pebble';
    return () => delete page.dataset.bar;
  }, [place]);

  if (!place) return null;
  return createPortal(
    <div
      className={cx('pebble', look, on && 'is-here', open && 'is-open')}
      data-open={open ?? undefined}
      data-field={field ?? undefined}
      data-written={written || undefined}
      data-turns={turns || undefined}
      data-from-head={takes?.isField || undefined}
      data-comes={comes ?? undefined}
      style={{ '--night-of-head': picture.night }}
      ref={whole}
      inert={!on}
    >
      {/* A press beside it only folds it: it goes with the press, or a finger would open the film under it */}
      <div className="pebble__beside" onClick={() => fold('press')} />
      <span className="pebble__shade pebble__shade--rests" />
      {Object.keys(pages).map((kind) => (
        <span key={kind} className="pebble__shade" data-kind={kind} data-on={open === kind || undefined} />
      ))}
      <div className="pebble__paper" data-part="bar">
        <PebbleField is={field} {...{ words, given, toFinds: way.toFinds }} isShort={isPhone} onUse={() => setOpen('search')} onFold={rest} onStop={stop} />
        {Object.entries(pages).map(([kind, Page]) => (
          <div key={kind} className={cx('pebble__page', open === kind && 'is-open')} data-kind={kind} inert={open !== kind}>
            <div className="pebble__on">
              <Still on={open !== kind}>
                {drawn[kind] && <Page key={drawn[kind]} {...{ words, given, way, month, chosen, fold }} />}
              </Still>
            </div>
            <button type="button" className="pebble__close" aria-label={words.subjects.close} onClick={(e) => fold(e.detail ? 'press' : 'key')}>
              <PenIcon name="close" />
            </button>
          </div>
        ))}
        <div className="pebble__line" onPointerEnter={search.wake} inert={Boolean(field)}>
          <button type="button" className="pebble__search" data-opens="search" aria-label={words.search.open} onClick={() => show('search')}>
            <PenIcon name="search" />
          </button>
          {/* Under the field, until the list is back, and as all of it goes, they stay as they were */}
          <Still on={Boolean(field) || search.finds || leaves}>
            <PebbleWords {...{ words: saysAs(words, subjectsWord), now, change, month, goesFar, has, open, toggle, given }} saysSubject={!takes || takes.subject} takesOff={chosen} />
          </Still>
        </div>
      </div>
      <span className="pebble__edge" />
    </div>,
    place,
  );
}
BarPebble.opensYears = true;
BarPebble.searches = true;
BarPebble.takes = true;
