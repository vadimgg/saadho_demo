import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import './day-line.css';

/**
 * The places along a day: a brushed line with a dot for each, their names under it, and the sun at the
 * one that is on. From one to the next the sun goes along the line.
 * places:   as usePlaces gives them
 * at:       which of them is on, or null
 * within:   something is on show: a phone then keeps the line and lets the names go, as the one that is
 *           on is the head's title, and its subjects stand here
 * onChoose: a press on one, given which;  onNear: the pointer or the keyboard is on one, or null
 * children: a last thing beside the names, on a phone
 */
export function DayLine({ places, at, within, onChoose, onNear, children }) {
  // Where the sun was before: it goes on from there, or fades there; from nowhere, it comes by light
  const [sun, setSun] = useState({ at, from: null });
  if (sun.at !== at) setSun({ at, from: sun.at });
  // Reduced motion: it doesn't travel, but comes by light where it is next
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  return (
    <ul className={cx('day-line', within && 'is-within')} style={{ '--count': places.length }}>
      {places.map((place, i) => (
        <li key={place.name} className={cx('day-line__hour', i === at && 'is-on')} style={{ '--i': i }}>
          <button
            type="button"
            className="day-line__place"
            data-opens={place.name}
            aria-current={i === at ? 'true' : undefined}
            onClick={() => onChoose(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onNear(i)}
            onPointerLeave={() => onNear(null)}
            onFocus={(e) => e.target.matches(':focus-visible') && onNear(i)}
            onBlur={() => onNear(null)}
          >
            <span className="day-line__dot" aria-hidden="true" />
            <span className="day-line__name t-heading">{place.name}</span>
            <span className="day-line__hint t-body-s">{place.hint}</span>
          </button>
          <noscript>
            <SubjectWords subjects={place.topics} />
          </noscript>
        </li>
      ))}
      {children && <li className="day-line__last">{children}</li>}
      <li
        key={still ? `sun ${at}` : 'sun'}
        className={cx('day-line__sun', still && 'arrive', at !== null && 'is-up', at !== null && sun.from !== null && 'is-going')}
        style={{ '--i': at ?? sun.from ?? 0, '--far': Math.abs((at ?? 0) - (sun.from ?? 0)) }}
        aria-hidden="true"
      />
    </ul>
  );
}
