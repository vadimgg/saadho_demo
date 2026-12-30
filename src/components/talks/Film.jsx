import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useIconDesign } from '#components/icons/iconDesign.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { StampCircle } from '#components/icons/stamp/StampCircle.jsx';
import { cx } from '#lib/cx.js';
import { useAtEnd } from './next/useAtEnd.jsx';
import { FilmBar } from './FilmBar.jsx';
import { FilmDark } from './FilmDark.jsx';
import { FilmWords } from './FilmWords.js';
import { TalkStill } from './TalkStill.jsx';
import './film.css';

/** What lies between the still and its film as this comes in the theater. A study tries others (src/studies/talk/FilmComes.jsx) */
export const FilmComes = createContext(FilmDark);

/**
 * A talk's film: its still, with the sign to play in its corner (the middle is where the face is);
 * pressed, YouTube's player comes up out of it as soon as it plays; and once it has been seen to its end, the talk that comes next
 * (next/useAtEnd.jsx).
 * film:  its player (useFilm), and all that is known of it: the end needs nothing else
 * label: what the press does, read aloud ("Play")
 * from:  the second to begin at
 * done:  how much of it has been watched, in %
 * AtEnd: another design of what its end shows (next/README.md); null: nothing. A place of the site leaves it out
 * children: what lies on the still beside the sign
 * Its classes say where it is: is-on, it was pressed; has-begun, there is something to see in it; is-over, its end is shown.
 */
export function Film({ talk, film, label, from = 0, done, AtEnd, soon, className, children }) {
  const { isOver, end } = useAtEnd({ talk, film, AtEnd });
  const Comes = useContext(FilmComes);
  // The site's play button (icons/stamp/StampCircle.jsx). A study's set stands in its place if it says so (onCard); other sets show a sail in a disc
  const Own = useIconDesign('playButton');
  const Ring = !Own ? StampCircle : Own.onCard ? Own : null;
  const button = useRef(null);
  const wasPressed = useRef(false);
  const was = useRef(false);
  // The way into the theater, where the sign for it lies on this film (FilmWords.js)
  const [toWords, setToWords] = useState(null);

  // The keyboard goes from the sign that was pressed into the player, once that is seen; and comes back to the sign when it is taken away, or to
  // what stands for it. Not if it has gone elsewhere meanwhile
  useEffect(() => {
    const isFree = [document.body, button.current].includes(document.activeElement);
    if (film.begun && wasPressed.current && isFree) film.frame.ref.current?.focus({ preventScroll: true });
    if (!film.begun && was.current && isFree) button.current?.parentElement.querySelector(isOver ? '.at-end button' : '.film__play')?.focus({ preventScroll: true });
    was.current = film.begun;
    wasPressed.current = false;
  }, [film.begun]); // eslint-disable-line react-hooks/exhaustive-deps

  // What goes full screen is the film with its controls (film.css): a box that takes no room of its own
  return (
    <div className="film-screen">
      <TalkStill talk={talk} done={film.on || isOver ? undefined : done} soon={soon} className={cx('film', film.on && 'is-on', film.begun && 'has-begun', isOver && 'is-over', className)}>
        <button
          type="button"
          className="film__play"
          ref={button}
          inert={film.begun || isOver}
          onClick={() => {
            wasPressed.current = true;
            film.play(from);
          }}
        >
          <span className={cx('film__sign', Ring && 'film__sign--ring')}>{Ring ? <Ring mode="ready" /> : <PlayIcon />}</span>
          <span className="visually-hidden">
            {label}: {talk.title}
          </span>
        </button>
        <Comes />
        {film.frame && <iframe key={film.frame.src} className="film__frame" inert={!film.begun} {...film.frame} />}
        <FilmWords.Provider value={setToWords}>{children}</FilmWords.Provider>
        {end}
      </TalkStill>
      {film.begun && <FilmBar film={film} language={talk.language} onWords={toWords} />}
    </div>
  );
}
