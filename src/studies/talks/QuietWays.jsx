import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './quiet-ways.css';

/**
 * The language and the length, seldom wanted, behind one quiet line over the list: a press shows
 * them, and what is set stands beside it and is taken off with a press.
 * words, ways, choose: the head's own (src/sections/Talks/find/README.md)
 * children: what stands at the line's other end, buttons
 */
export function QuietWays({ words, ways, choose, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!ways.length && !children) return null;
  return (
    <div className="quiet-ways">
      <div className="quiet-ways__line t-body-s">
        {children}
        {ways.filter((way) => way.said).map((way) => (
          <button key={way.key} type="button" className="quiet-ways__set arrive" onClick={() => choose({ [way.key]: null })}>
            {way.said}
            <PenIcon name="close" />
            <span className="visually-hidden">: {words.sentence.takeOff}</span>
          </button>
        ))}
        {ways.length > 0 && (
          <button type="button" className="quiet-ways__open" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            {sentence(ways.map((way) => words.heads[way.key]).join(', '))}
            <PenIcon name="down" />
          </button>
        )}
      </div>
      <div className="quiet-ways__all" id={id} hidden={!open}>
        <div className="quiet-ways__rows arrive" key={open}>
          <Ways ways={ways} choose={choose} />
        </div>
      </div>
    </div>
  );
}

const sentence = (text) => text[0].toUpperCase() + text.slice(1);
