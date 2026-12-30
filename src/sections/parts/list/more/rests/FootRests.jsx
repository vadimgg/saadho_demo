import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { SwapWords } from '#components/talks/SwapWords.jsx';
import { useHydrated } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { BySelfSwitch } from '../BySelfSwitch.jsx';
import { partOf } from './becomes.js';
import { lands, leaves } from './leaves.js';
import { endAll } from './leaf.js';
import { MonthsRow } from './MonthsRow.jsx';
import { look, opens } from './opens.js';
import { nameOf, nextOf, stepTo } from './steps.js';
import { TheEnd } from './TheEnd.jsx';
import { useBySelf } from './useBySelf.js';
import { useComesUp } from './useComesUp.js';
import { useWholeRow } from './useWholeRow.js';
import { YearsRow } from './YearsRow.jsx';
import './foot-rests.css';

/** How many of the films it brings are in sight at once, at most. */
const SOON = 6;

/**
 * The list's foot, a threshold: the name of what comes next, a month's or a year's, large. It waits for a press, opens at once,
 * and the name goes from there to its place over its films. Under it the years, as pages are, and the months of that year that come
 * after it: a press begins there, and the name pressed goes to its place too. Last a switch, for whoever would have the films come
 * by themselves: from then on the next ones stand there before one gets to the foot, year after year (useBySelf.js), and it is met
 * only as one comes up to it from the footer.
 * bySelf: { isOn, set(boolean), waits }, whether they come by themselves, and that they don't just now, for what is found stands
 *         there instead of the list; left out, they never do, and nothing is said of it
 * preload(item): the address of a picture to fetch before one presses, for those it brings first; left out, none is fetched
 * What else it is given: src/sections/parts/list/more/README.md
 */
export function FootRests({ bySelf, preload, ...way }) {
  const { words, items, times, link, older, first, end, total, step, all, isComing, narrowed, moves } = way;
  const foot = useRef(null);
  const next = nextOf(way, end);
  const year = next?.year;
  const to = stepTo(way, end, step);

  // How many stood there before the last that came by themselves
  const [had, setHad] = useState(null);
  const areHere = all.length >= total;
  useBySelf(foot, {
    isOn: Boolean(bySelf?.isOn && !bySelf.waits && older && !isComing),
    brings: ({ inSight }) => {
      // As long as they are being fetched only whoever stands at the foot is told that they come
      if (!areHere && !inSight) return;
      setHad(end);
      older({ to, bySelf: true, inSight });
    },
  });
  const rest = next && !next.begins ? year.at + year.count - end : 0;
  // Not before the page is awake: until then it doesn't know what its address asks for, and would write over it
  const isReady = useHydrated() && areHere;
  useWholeRow(foot, older && isReady && rest ? (count) => older({ to: end + Math.min(count, rest), bySelf: true }) : null, `${items[0]?.id} ${end} ${isReady}`);
  const goOn = () => {
    if (isComing) return;
    setHad(null);
    older({ to });
  };
  // Turned on, it goes on from there at once, as at a press, and takes the keyboard along
  const turn = (isOn) => {
    bySelf.set(isOn);
    if (isOn) goOn();
  };

  // Of a time further off, the name pressed goes to its place over the films by itself
  const pressed = useRef(null);
  const from = useRef(null);
  const goes = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        pressed.current = e.currentTarget.firstElementChild;
        pressed.current.dataset.goes = '';
        onClick(e);
        // It is in the likeness that it is missing
        delete pressed.current.dataset.goes;
        pressed.current = null;
      },
    };
  };
  useLayoutEffect(() => {
    if (!foot.current) return;
    // While they are awaited it says so, and it is from there that the list opens
    if (isComing && items.length) from.current = look(foot.current);
    moves.current = {
      leaves: (how) => {
        if (how === 'older') from.current = look(foot.current);
        else {
          from.current = pressed.current && partOf(pressed.current);
          leaves(foot.current.closest('[data-list]'));
        }
      },
      comes: (articles, how) => {
        if (how === 'older') opens(foot.current, from.current, articles, headOf(articles[0]));
        else lands(articles, from.current, foot.current);
      },
    };
  });
  useEffect(() => {
    window.addEventListener('popstate', endAll);
    return () => {
      window.removeEventListener('popstate', endAll);
      endAll();
      moves.current = null;
    };
  }, [moves]);

  // The pictures of the films it brings first are there before the press
  const up = useRef(null);
  useComesUp(up, () => preload && all.slice(end, end + SOON).forEach((talk) => (new Image().src = preload(talk))));

  // All of it was there from the first: nothing goes on, and nothing ends
  if (!older && total <= step) return null;
  return (
    <div ref={foot} className="foot-rests-place">
      {!older ? <TheEnd {...way} link={goes} isAll={!narrowed} /> : (
        <div className="foot-rests" data-part="more" ref={up}>
          <button type="button" className="foot-rests__press" onClick={goOn} aria-busy={isComing || undefined}>
            <span className="foot-rests__light" />
            {next && <span className="foot-rests__on t-body-s"><SwapWords words={words.foot.onTo} others={words.foot.coming} isOther={isComing} centred /></span>}
            {next && <span className="foot-rests__name t-display" data-becomes="name">{nameOf(next.time)}</span>}
            {!next && <span className="t-heading-l"><SwapWords words={words.list.more} others={words.foot.coming} isOther={isComing} centred /></span>}
            <span className="foot-rests__rule" data-becomes="rule"><Ornament name="rule-l" stretch /></span>
          </button>
          {next && <YearsRow {...{ times, words }} link={goes} here={year.key} className="foot-rests__years" />}
          {next && <MonthsRow year={year} after={next.month} words={words} link={goes} className="foot-rests__months" />}
          {bySelf && (
            <div className="foot-rests__self">
              <BySelfSwitch isOn={bySelf.isOn} set={turn} words={words} />
            </div>
          )}
        </div>
      )}
      <p className="visually-hidden" role="status">
        {had !== null && had >= first && end > had && say(words.foot.came, { n: end - had, time: timeInWords(items.at(-1).published.slice(0, 7)) })}
      </p>
    </div>
  );
}

/** What stands over the first of the films that came: its year's head, or the name that stays where one went on (RestMarks). */
function headOf(article) {
  const chapter = article.closest('section');
  if (!chapter) return null;
  const at = [...chapter.querySelectorAll('article')].indexOf(article);
  return chapter.querySelector(at ? `[data-at="${at}"]` : '[data-head]');
}
