import { useEffect, useState } from 'react';
import { useIconDesign } from '#components/icons/iconDesign.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { StampCircle } from '#components/icons/stamp/StampCircle.jsx';
import { timeOf } from '#lib/talks/tell.js';
import { useTalksContext } from './TalksContext.js';
import { TheaterIcon } from './theater/TheaterIcon.jsx';
import './film-bar.css';

/**
 * The site's own controls for a talk's film, in place of YouTube's bar: play and pause, the theater, how far it is, its sound, its
 * subtitles and full screen. They stand under the picture, never on it: YouTube lets nothing cover its player. How loud is the device's own; a phone has its keys for silence too.
 * film:    useFilm's;  language: the talk's, for its subtitles
 * onWords: (event) goes into the theater, where the words stand large; without it there is no button for that
 * In the theater (read/sheet/Room.jsx) it stands before the film has begun too, and has neither button, the words being there:
 * isBare: none;  onPlay(), playRef: the theater's own way of going on, and a ref to its button;  second, of: where it will
 * begin, and how long the talk is, until the player says
 */
export function FilmBar({ film, language, onWords, isBare = false, onPlay, playRef, second = 0, of = 0 }) {
  const all = useTalksContext()?.words;
  const words = all?.card;
  // The play button that lies on the film before it begins (Film.jsx), so that it is one sign all along
  const Own = useIconDesign('playButton');
  const Ring = !Own ? StampCircle : Own.onCard ? Own : null;
  const [{ currentTime = second, duration = of, muted = false }, hear] = useState({});
  // Where the hand holds the line, before it lets go
  const [held, setHeld] = useState(null);
  const { watch, isTitled } = film;
  useEffect(() => watch(hear), [watch]);
  // Full screen takes the box that holds the film and its controls (Film.jsx): the player's frame lies in the film, in that
  const screen = () => film.frame.ref.current?.parentElement.parentElement;
  const [isFull, setFull] = useState(false);
  useEffect(() => {
    const look = () => setFull(Boolean(document.fullscreenElement?.contains(film.frame?.ref.current ?? null)));
    document.addEventListener('fullscreenchange', look);
    return () => document.removeEventListener('fullscreenchange', look);
  });
  const isPlaying = film.is === 'plays';
  const at = held ?? (film.begun ? currentTime : second);

  function letGo() {
    if (held === null) return;
    if (film.begun) film.seek(held);
    else film.play(held);
    hear((was) => ({ ...was, currentTime: held }));
    setHeld(null);
  }

  return (
    <div className="film-bar">
      <button
        ref={playRef}
        type="button"
        className="film-bar__button"
        aria-label={isPlaying ? words?.pause : words?.play}
        onClick={onPlay ?? (() => (isPlaying ? film.pause() : film.play()))}
      >
        {Ring ? (
          <span className="film-bar__ring">
            <Ring mode={isPlaying ? 'playing' : film.begun ? 'paused' : 'ready'} isRound={film.isWaiting} />
          </span>
        ) : isPlaying ? (
          <Lines d="M9 6v12M15 6v12" />
        ) : (
          <PlayIcon />
        )}
      </button>
      {/* On the full screen nothing else is seen, the theater neither */}
      {onWords && !isFull && (
        <button type="button" className="film-bar__button film-bar__sign film-bar__theater" aria-label={all?.theater?.watch} onClick={onWords}>
          <TheaterIcon />
        </button>
      )}
      <input
        type="range"
        className="film-bar__line"
        aria-label={words?.seek}
        aria-valuetext={timeOf(at)}
        min="0"
        max={Math.floor(duration)}
        value={Math.floor(at)}
        style={{ '--done': duration ? `${(at / duration) * 100}%` : '0%' }}
        onChange={(e) => setHeld(Number(e.target.value))}
        onPointerUp={letGo}
        onKeyUp={letGo}
        onBlur={letGo}
      />
      <span className="film-bar__time t-meta">
        {timeOf(at)}
        <span className="film-bar__of"> / {timeOf(duration)}</span>
      </span>
      <button
        type="button"
        className="film-bar__button film-bar__sign film-bar__mute"
        aria-label={muted ? words?.unmute : words?.mute}
        onClick={() => {
          film.mute(!muted);
          hear((was) => ({ ...was, muted: !muted }));
        }}
      >
        <Lines d={muted ? 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6' : 'M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11'} />
      </button>
      {!isBare && (
        <button
          type="button"
          className="film-bar__button film-bar__sign film-bar__titles t-meta t-strong"
          aria-label={words?.captions}
          aria-pressed={isTitled}
          onClick={() => film.captions(isTitled ? null : language)}
        >
          CC
        </button>
      )}
      {/* An iPhone gives a page's frame no full screen */}
      {document.fullscreenEnabled && film.frame && (
        <button
          type="button"
          className="film-bar__button film-bar__sign"
          aria-label={isFull ? words?.exitFullScreen : words?.fullScreen}
          onClick={() => (isFull ? document.exitFullscreen() : screen()?.requestFullscreen())}
        >
          <Lines d={isFull ? 'M9 5v4H5M19 9h-4V5M15 19v-4h4M5 15h4v4' : 'M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4'} />
        </button>
      )}
    </div>
  );
}

/** A sign of plain strokes, where the brush has drawn none yet. */
const Lines = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
