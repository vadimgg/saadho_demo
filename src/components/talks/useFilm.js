import { useCallback, useEffect, useRef, useState } from 'react';

const PLAYER = 'https://www.youtube-nocookie.com';
// YouTube's own numbers for what its player is doing
const ENDED = 0;
const PLAYING = 1;

/** Stops the film that is playing now, wherever on the page it is: there is one at a time. */
let stopOther = null;

/**
 * A talk's film: YouTube's player, asked for only when it is pressed, so nothing of theirs is on the
 * page before that. One plays at a time: starting another takes the first away. At its end the still
 * comes back, not YouTube's wall of other films.
 *
 * talk:    { youtube, title }
 * onTime:  (second) => void, as it plays, about four times a second
 * Returns:
 *   on           the player is there (draw its frame)
 *   play(from)   starts it at a second, or goes on with one that was paused
 *   pause()      holds it where it is
 *   isPlaying()  whether it plays right now
 *   stop()       takes the player away
 *   frame        the <iframe>'s props
 */
export function useFilm({ talk, onTime }) {
  const [from, setFrom] = useState(null);
  const frame = useRef(null);
  // What it last said it was doing
  const doing = useRef(null);
  const tell = useRef(onTime);
  useEffect(() => {
    tell.current = onTime;
  });
  const on = from !== null;

  const say = useCallback((message) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), PLAYER), []);
  const command = useCallback((func, args = []) => say({ event: 'command', func, args }), [say]);
  const stop = useCallback(() => setFrom(null), []);

  const play = useCallback(
    (second) => {
      if (frame.current) {
        if (second !== undefined) command('seekTo', [second, true]);
        command('playVideo');
        return;
      }
      if (stopOther !== stop) stopOther?.();
      stopOther = stop;
      setFrom(Math.floor(second ?? 0));
    },
    [command, stop],
  );
  const pause = useCallback(() => command('pauseVideo'), [command]);

  useEffect(() => {
    if (!on) return;
    const heard = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      let info;
      try {
        info = JSON.parse(e.data)?.info;
      } catch {
        return;
      }
      if (info?.currentTime) tell.current?.(info.currentTime);
      if (info?.playerState !== undefined) doing.current = info.playerState;
      if (info?.playerState === ENDED) stop();
    };
    window.addEventListener('message', heard);
    return () => {
      window.removeEventListener('message', heard);
      doing.current = null;
      if (stopOther === stop) stopOther = null;
    };
  }, [on, stop]);

  // It says where it is only once it is asked to, and it isn't always ready to be asked as it loads
  const asked = useRef([]);
  useEffect(() => () => asked.current.forEach(clearTimeout), []);
  const onLoad = () => {
    asked.current = [0, 600, 1800].map((wait) => setTimeout(() => say({ event: 'listening', id: 1 }), wait));
  };

  return {
    on,
    play,
    pause,
    isPlaying: () => doing.current === PLAYING,
    stop,
    frame: on && {
      ref: frame,
      title: talk.title,
      src: `${PLAYER}/embed/${talk.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&start=${from}`,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
      referrerPolicy: 'strict-origin-when-cross-origin',
      onLoad,
    },
  };
}
