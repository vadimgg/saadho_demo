import { useCallback, useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useDismiss } from '#lib/hooks.js';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './quiet-ways.css';

/**
 * The language and the length, seldom wanted, behind one quiet word at the end of the count's line.
 * A press lays them over the list, under the line, as wide as what is around it (the nearest
 * positioned element). Once something is set, that is the word.
 * Before it, the reader's own list, once there is one.
 * words, saved, ways, choose: the head's own (src/sections/Talks/find/README.md)
 */
export function QuietWays({ words, saved, ways, choose }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const whole = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    // A press elsewhere takes the focus with it; Esc leaves it to the button
    if (whole.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(whole, open, close);
  const set = ways.map((way) => way.said).filter(Boolean);
  return (
    <div className="quiet-ways" ref={whole}>
      {saved && !saved.on && (
        <a className="quiet-ways__saved t-body-s" {...saved.link}>
          {saved.name} {saved.count}
        </a>
      )}
      {ways.length > 0 && (
        <button type="button" className={cx('quiet-ways__open t-body-s', set.length && 'is-set')} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} ref={button}>
          {sentence((set.length ? set : ways.map((way) => words.heads[way.key])).join(', '))}
          <PenIcon name="down" />
        </button>
      )}
      <div className="quiet-ways__all" id={id} hidden={!open}>
        <div className="quiet-ways__rows arrive" key={open}>
          <Ways ways={ways} choose={choose} />
        </div>
      </div>
    </div>
  );
}

const sentence = (text) => text[0].toUpperCase() + text.slice(1);
