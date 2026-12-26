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
 * Before the search it leaves room for the way through the list (TalksContext, `bar`).
 * children: what lies in the bar behind the words (decoration)
 */
export function StayingBar({ head, lead, sign, now, change, search, onChange, onSearch, onNear, className, children }) {
  const gone = useGoneBy(head);
  const { setBar } = useTalksContext();
  return (
    <div className={cx('staying-bar', gone && 'is-on', className)} inert={!gone}>
      {children}
      <div className="staying-bar__row container">
        <button type="button" className="staying-bar__now t-statement-s" aria-haspopup="dialog" aria-label={`${now}. ${change}`} onClick={onChange}>
          {sign}
          <span>
            {lead && `${lead} `}
            <span className={lead && 'staying-bar__named'}>{now}</span>
          </span>
          <PenIcon name="down" />
        </button>
        <span className="staying-bar__room" ref={setBar} />
        <button type="button" className="staying-bar__search" aria-label={search} onPointerDown={onNear} onClick={onSearch}>
          <PenIcon name="search" />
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
