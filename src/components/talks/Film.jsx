import { useEffect, useRef } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { TalkStill } from './TalkStill.jsx';
import './film.css';

/**
 * A talk's film: its still, with the sign to play in its corner (the middle is where the face is);
 * pressed, YouTube's player in its place.
 * film:  its player (useFilm)
 * label: what the press does, read aloud ("Play")
 * from:  the second to begin at
 * done:  how much of it has been watched, in %
 */
export function Film({ talk, film, label, from = 0, done, soon, className, children }) {
  const button = useRef(null);
  const was = useRef(false);

  // The keyboard goes into the player with the press, and comes back to the sign when it is taken away
  useEffect(() => {
    if (film.on) film.frame.ref.current?.focus({ preventScroll: true });
    else if (was.current && document.activeElement === document.body) button.current?.focus({ preventScroll: true });
    was.current = film.on;
  }, [film.on]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TalkStill talk={talk} done={film.on ? undefined : done} soon={soon} className={cx('film', film.on && 'is-on', className)}>
      <button type="button" className="film__play" ref={button} inert={film.on} onClick={() => film.play(from)}>
        <span className="film__sign">
          <PlayIcon />
        </span>
        <span className="visually-hidden">
          {label}: {talk.title}
        </span>
      </button>
      {film.on && <iframe key={film.frame.src} className="film__frame" {...film.frame} />}
      {children}
    </TalkStill>
  );
}
