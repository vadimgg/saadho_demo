import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { useMediaQuery } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { FindIn } from './FindIn.jsx';
import { SaidLines, linesIn } from './SaidLines.jsx';
import { useTalksContext } from './TalksContext.js';
import { bring } from './readingRoom.js';
import { useFindIn } from './useFindIn.js';
import { useReadAlong } from './useReadAlong.js';
import './said.css';

/** Where the paper stands beside the film, and lies open from the first (said.css, talk-page.css). */
const BESIDE = '(min-width: 860px)';

/** The line a second falls in, by its number; -1 before the first. */
const lineAt = (lines, second) => (lines && second !== null ? lines.findLastIndex(([at]) => at <= second) : -1);

/**
 * Reading what is said in a talk: a paper that opens under its title. A press on a line plays the film from
 * there; while it plays the line being said is marked and the text keeps up with it; a word can be found in
 * it. Beside the film it is open from the first and scrolls by itself; under it, it opens when asked, and the
 * film stays in sight over it.
 * built:   the lines as the page was built with them (SaidLines), a list for each language
 * said:    [{ language, isRaw }], what those lists are
 * second:  where the film is, or will begin; null at its beginning
 * isOn:    the film is there;  play: (second) => void
 * asked:   { q, at } what was searched for, and the second it is said at, by someone who comes from there; the
 *          paper opens at it
 */
export function Said({ built, said, second, isOn, play, asked }) {
  const { words } = useTalksContext();
  const say = words.read;
  const id = useId();

  const isBeside = useMediaQuery(BESIDE);
  const [chosen, setOpen] = useState(null);
  const isOpen = chosen ?? (isBeside || Boolean(asked));

  // The words are in the page once, in its HTML: they are read from there as the paper opens
  const holder = useRef(null);
  const [texts, setTexts] = useState(null);
  useEffect(() => {
    if (isOpen && holder.current) setTexts(linesIn(holder.current));
  }, [isOpen]);
  const [language, setLanguage] = useState(said[0].language);
  const which = said.findIndex((one) => one.language === language);
  const lines = texts?.[which] ?? null;

  const [typed, setTyped] = useState(undefined);
  const query = typed === undefined ? (asked?.q ?? null) : typed;
  const isFinding = isOpen && query !== null;
  const now = lineAt(lines, second);
  const find = useFindIn(lines, isFinding ? query : null, asked ? lineAt(lines, asked.at) : 0);

  const list = useRef(null);
  const along = useReadAlong({ list, now, isOn: isOn && isOpen, key: lines });

  // Opened by a search, the page is there at once; and again when the letters have come, which move it
  const isArriving = useRef(true);
  useLayoutEffect(() => {
    if (!lines || !isArriving.current) return;
    isArriving.current = false;
    if (now < 1 || !(asked || isBeside)) return;
    const go = () => list.current && bring(list.current.children[now], { atOnce: true });
    go();
    const y = window.scrollY;
    document.fonts.ready.then(() => Math.abs(window.scrollY - y) < 2 && go());
  }, [lines]); // eslint-disable-line react-hooks/exhaustive-deps

  // The word looked at comes into sight, but for the first one of a search one arrives from: that is where one is
  const looked = find?.looked;
  useEffect(() => {
    if (!looked || typed === undefined) return;
    along.hold();
    bring(list.current.children[looked.line]);
  }, [looked?.line, looked?.n, typed !== undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  const field = useRef(null);
  const findButton = useRef(null);
  const openFind = () => {
    flushSync(() => setTyped(''));
    field.current.focus({ preventScroll: true });
  };
  const closeFind = () => {
    flushSync(() => setTyped(null));
    findButton.current?.focus({ preventScroll: true });
  };
  const step = (by) => {
    // Going on from the word one arrived at is one's own step
    if (typed === undefined) setTyped(query);
    find?.next(by);
  };
  const playLine = useCallback((at) => play(at), [play]);

  return (
    <section className={cx('said', chosen !== null || asked ? (isOpen ? 'is-open' : 'is-shut') : 'is-free')} aria-labelledby={`${id}-title`}>
      <div className="said__head">
        <h2 className="said__title t-heading" id={`${id}-title`} hidden={isFinding}>
          <button type="button" className="said__fold" aria-expanded={isOpen} aria-controls={`${id}-text`} onClick={() => setOpen(!isOpen)}>
            <span>{say.title}</span>
            <PenIcon name="down" className="said__sign" />
          </button>
        </h2>
        {isFinding ? (
          <FindIn {...{ query, find, step }} words={say} ref={field} type={setTyped} close={closeFind} />
        ) : (
          <button type="button" className="said__find t-meta" ref={findButton} onClick={openFind} inert={!isOpen}>
            <PenIcon name="search" />
            <span>{say.find}</span>
          </button>
        )}
      </div>
      <div className="said__paper" id={`${id}-text`}>
        <div className="said__text" data-reading-pane>
          <Tabs
            className="said__languages"
            label={say.readIn}
            items={said.map((one) => ({ id: one.language, label: words.subjects[one.language] }))}
            value={language}
            onChange={setLanguage}
          >
            <p className="said__note t-meta">
              {say.press}
              {said[which].isRaw && ` ${say.raw}`}
            </p>
            {lines ? (
              <SaidLines
                key={language}
                ref={list}
                {...{ language, lines, now }}
                found={find?.found}
                looked={looked}
                play={playLine}
                playFrom={words.talk.playFrom}
              />
            ) : (
              <div className="said__built" ref={holder}>
                {built}
              </div>
            )}
          </Tabs>
        </div>
      </div>
      {along.isAway && (
        <button type="button" className="said__back t-body-s arrive" onClick={along.back}>
          {say.toNow}
        </button>
      )}
    </section>
  );
}
