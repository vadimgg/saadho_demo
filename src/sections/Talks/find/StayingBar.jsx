import { useEffect, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import './staying-bar.css';

/**
 * What stays at hand under the header once a head has gone by: what is on show, which a press
 * changes on the sheet of subjects, and the search.
 * head:     a ref to the head's element
 * lead:     the words before it ("Talks on")
 * sign:     a small picture before the words (decoration)
 * now, change: what is on show, and what a press does, read aloud
 * onChange: the press, given its event;  onSearch, and onNear just before it
 * every:    a word at the right for that press ("Every subject"); what is on show is then only said
 * upwards:  it is there only on the way back up, and goes again on the way down
 * Before the search it leaves room for the way through the list (TalksContext, `bar`).
 * children: what lies in the bar behind the words (decoration)
 */
export function StayingBar({ head, lead, sign, now, change, search, onChange, onSearch, onNear, every, upwards, className, children }) {
  const gone = useGoneBy(head);
  const back = useWayBack(upwards);
  // The keyboard is in it
  const [held, setHeld] = useState(false);
  const on = gone && (!upwards || back || held);
  const { setBar } = useTalksContext();
  const said = (
    <>
      {sign}
      <span>
        {lead && `${lead} `}
        <span className={lead && 'staying-bar__named'}>{now}</span>
      </span>
    </>
  );
  return (
    <div
      className={cx('staying-bar', on && 'is-on', className)}
      inert={!on}
      onFocus={(e) => setHeld(e.target.matches(':focus-visible'))}
      onBlur={() => setHeld(false)}
    >
      {children}
      <div className="staying-bar__row container">
        {every ? (
          <p className="staying-bar__now t-statement-s">{said}</p>
        ) : (
          <button type="button" className="staying-bar__now t-statement-s" aria-haspopup="dialog" aria-label={`${now}. ${change}`} onClick={onChange}>
            {said}
            <PenIcon name="down" />
          </button>
        )}
        <span className="staying-bar__room" ref={setBar} />
        {every && (
          <button type="button" className="staying-bar__every t-body-s" aria-haspopup="dialog" onClick={onChange}>
            {every}
            <PenIcon name="down" />
          </button>
        )}
        <button type="button" className={cx('staying-bar__search', every && 'staying-bar__search--said t-body-s')} aria-label={search} onPointerDown={onNear} onClick={onSearch}>
          <PenIcon name="search" />
          {every && <span className="staying-bar__word">{search}</span>}
        </button>
      </div>
    </div>
  );
}

/** Whether the element's foot has gone up under the header. */
function useGoneBy(ref) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    const watch = new IntersectionObserver(([e]) => setGone(!e.isIntersecting && e.boundingClientRect.bottom <= header + 1), { rootMargin: `${-header}px 0px 0px 0px` });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return gone;
}

/** How far up the page is moved before that means the reader is on the way back, and how far down before not, in px. */
const BACK = 60;
const ON = 12;

/** Whether the page was last scrolled up, by more than a hand's unrest. on: whether to look at all */
function useWayBack(on) {
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (!on) return;
    let isBack = false;
    // The furthest it went the way it is going
    let far = window.scrollY;
    const look = () => {
      // Safari lets the page go past its ends, and brings it back
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      if (isBack ? y - far > ON : far - y > BACK) {
        isBack = !isBack;
        setBack(isBack);
        far = y;
      } else {
        far = isBack ? Math.min(far, y) : Math.max(far, y);
      }
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [on]);
  return back;
}
