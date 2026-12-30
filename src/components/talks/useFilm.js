import { useCallback, useEffect, useRef, useState } from 'react';
import { FILM, leads } from './phases.js';

const PLAYER = 'https://www.youtube-nocookie.com';
// YouTube's own numbers for what its player is doing
const UNSTARTED = -1;
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const BUFFERING = 3;
/** So long a press waits for the film, in ms; after that it needs another. Once the film itself is on its way there is no such end. */
const WAITS_MS = 8000;
/** And so long, once the player was told to play and says that it hasn't begun: it doesn't always say that it wasn't let. */
const UNSTARTED_MS = 3000;

/**
 * When a player that can't hear yet is told to play, in ms after the press. Safari lets a film with sound begin only at a press, and what a
 * page tells its frame counts as pressed there for one second and no longer (WebKit: UserGestureToken, maximumIntervalForUserGestureForwarding).
 * When in that second it begins to hear nobody can say, so it is greeted again and again, and told to play as soon as it answers. One that
 * comes later is refused. The press after that reaches it at once, and lets it begin: tried in Safari's engine, December 2026.
 */
const STILL_PRESSED = Array.from({ length: 14 }, (_, n) => (n + 1) * 70);
/** How often the player is greeted until it answers, in ms: it says nothing before, and doesn't hear as it loads. */
const GREETS_MS = 250;
/** Safari's engine sometimes stands still where a film was to begin further in, though it has what comes next (December 2026).
    After so long, in ms, it is set going again. */
const STANDS_MS = 600;

/** Stops the film that is playing now, or takes the ending off the last that played, wherever on the page it is: there is one at a time. */
let stopOther = null;
/** Takes away the player that stands ready behind its still: of those there is one at a time too. */
let dropOther = null;

/**
 * A talk's film: YouTube's player behind its still. What it does is one word, `is`; what leads from one to the next is in phases.js.
 *
 * Until the film plays its still stays over it: nothing is seen of what YouTube shows as it loads, or where it wasn't let begin. The player is
 * asked for at the press, or a little before it, as a hand comes to where it is pressed (`ready`): so nothing of theirs is on a page before
 * somebody goes for a film. One plays at a time: starting another takes the first away. At its end the player goes, before YouTube's wall of
 * other films, and what comes after it lies on its still (next/useAtEnd.jsx).
 *
 * talk:    { youtube, title }
 * onTime:  (second) => void, as it plays, about four times a second
 * onEnd:   (stop) => void, at its end, for one that ends another way: nothing lies on its still, and it calls stop() itself (left out by all of the site)
 * Returns:
 *   is           `still`, `comes`, `plays`, `paused` or `over`. The next three say the same of it, for who needs no more:
 *   on           it was pressed: it comes, plays or is paused
 *   begun        there is something to see in it: it plays or is paused
 *   isOver       it was seen to its end, and nothing has been pressed since
 *   isWaiting    it was asked to play and hasn't begun, or needs more of the film before it can go on
 *   hasPlayer    the player is there, seen or not
 *   play(from)   starts it at a second, or goes on with one that was paused
 *   pause()      stops it where it is; before it has begun, it isn't to begin any more
 *   ready(from)  makes its player, unseen and silent, so that the next press reaches it at once
 *   holdBack(is) held back it may be asked to play, and gets as far as it can without being heard; it begins once it is let go
 *   isPlaying()  whether it plays right now
 *   stop()       takes the player away, and what lies on its still after its end
 *   subtitles(shown)  false: subtitles are kept off the film, true: they are as asked by captions()
 *   watch(hear)  hear(said) with all it tells, as it tells; returns how to stop
 *   seek(second) takes it there, playing or paused;  mute(is): its sound off or on;  captions(language): its subtitles in it, null: none
 *   frame        the <iframe>'s props, once it is to be there
 */
export function useFilm({ talk, onTime, onEnd }) {
  const [is, set] = useState('still');
  const [isWaiting, setWaiting] = useState(false);
  // The second its page is asked for with; null: there is no player
  const [from, setFrom] = useState(null);
  const now = useRef('still');
  const frame = useRef(null);
  // The last it said of everything it tells: playerState, currentTime …
  const said = useRef({});
  // It was asked to play, and has neither begun nor been stopped since
  const asks = useRef(false);
  // The second it begins at if it is only told to play, and one it has yet to be taken to
  const begins = useRef(0);
  const goesTo = useRef(null);
  const isHeld = useRef(false);
  const isMuted = useRef(false);
  // Its page has come;  the last press found it listening
  const isLoaded = useRef(false);
  const wasReached = useRef(false);
  // Subtitles are off until its viewer asks by our own control, which then says truly what is seen
  const isBare = useRef(true);
  const wantsTitles = useRef(false);
  const [isTitled, setTitled] = useState(false);
  const tries = useRef([]);
  const waits = useRef(null);
  const tell = useRef({});
  // Who is told all it says (the controls)
  const watchers = useRef(new Set());
  useEffect(() => {
    tell.current = { onTime, onEnd };
  });
  const hasPlayer = from !== null;

  // To '*': as it loads its page has no address yet, and what is sent to YouTube's is dropped. Nothing said here is a secret
  const say = useCallback((message) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), '*'), []);
  // Only once it has spoken: a command that comes while its page is still being made leaves it dumb for good (tried in Chrome, December 2026)
  const command = useCallback((func, args = []) => said.current.playerState !== undefined && say({ event: 'command', func, args }), [say]);
  const greet = useCallback(() => say({ event: 'listening', id: 1 }), [say]);

  const happens = useCallback((what) => {
    now.current = leads(FILM, now.current, what);
    set(now.current);
  }, []);
  const make = useCallback((second) => {
    begins.current = Math.floor(second);
    setFrom(begins.current);
  }, []);
  const stop = useCallback(() => {
    setFrom(null);
    happens('taken');
  }, [happens]);

  /** It isn't told to play again and again any more. */
  const rest = useCallback(() => {
    tries.current.forEach(clearTimeout);
    tries.current = [];
  }, []);
  /** It didn't begin. Our button is there again; but where that reached the player in vain, or the player never says a word though its page has
      come, it is shown as it is. */
  const giveUp = useCallback(() => {
    rest();
    clearTimeout(waits.current);
    setWaiting(false);
    const isDumb = isLoaded.current && said.current.playerState === undefined;
    happens(wasReached.current || isDumb ? 'shown' : 'refused');
  }, [happens, rest]);
  /** It is waited for, or not any more. most: no longer than so many ms */
  const wait = useCallback(
    (isWaiting, most) => {
      clearTimeout(waits.current);
      if (most) waits.current = setTimeout(giveUp, most);
      setWaiting(isWaiting);
    },
    [giveUp],
  );

  /** It is told to play. Held back it plays for a moment all the same, before it stands still again (`hears`): without its sound. */
  const begin = useCallback(() => {
    if (isHeld.current && now.current === 'comes' && !isMuted.current && !said.current.muted) {
      isMuted.current = true;
      command('mute');
    }
    if (goesTo.current !== null) {
      begins.current = Math.floor(goesTo.current);
      command('seekTo', [goesTo.current, true]);
      goesTo.current = null;
    }
    command('playVideo');
  }, [command]);

  const play = useCallback(
    (second) => {
      if (stopOther !== stop) stopOther?.();
      stopOther = stop;
      if (dropOther === stop) dropOther = null;
      const { playerState } = said.current;
      const hasBegun = now.current === 'plays' || now.current === 'paused';
      happens('asked');
      if (playerState !== PLAYING || !hasBegun) {
        asks.current = true;
        wait(true, WAITS_MS);
      }
      if (!frame.current) make(second ?? 0);
      else if (second !== undefined) goesTo.current = hasBegun || Math.floor(second) !== begins.current ? second : null;
      rest();
      wasReached.current = Boolean(frame.current) && playerState !== undefined;
      // It has begun before, so it may go on at any time, without a press: it is told once it is let go
      if (isHeld.current && now.current === 'paused') return;
      if (wasReached.current) return begin();
      // Greeted first: told before it answers, it plays and never says so, or fails
      tries.current = STILL_PRESSED.map((ms) =>
        setTimeout(() => {
          tries.current.shift();
          if (said.current.playerState === undefined) greet();
          else begin();
        }, ms),
      );
    },
    [begin, greet, happens, make, rest, stop, wait],
  );
  const pause = useCallback(() => {
    rest();
    if (asks.current || now.current === 'plays') command('pauseVideo');
    asks.current = false;
    if (now.current === 'comes') happens('stopped');
    wait(false);
  }, [command, happens, rest, wait]);
  const ready = useCallback(
    (second = 0) => {
      if (now.current !== 'still' || frame.current) return;
      if (dropOther !== stop) dropOther?.();
      dropOther = stop;
      make(second);
    },
    [make, stop],
  );
  const holdBack = useCallback(
    (is) => {
      isHeld.current = is;
      if (is) return;
      if (isMuted.current) command('unMute');
      isMuted.current = false;
      // A film still buffering needs only its sound. One we stopped at its first frame needs to be started again.
      const { playerState } = said.current;
      if (asks.current && now.current !== 'still' && playerState !== undefined && playerState !== BUFFERING) begin();
    },
    [begin, command],
  );

  // YouTube documents no way to do this. Its player lets go of what draws subtitles, and takes it back with the choice
  // its viewer had made, on or off (tried December 2026). Should it stop listening, the subtitles just stay.
  // What draws them comes some time after the film has begun, on a slow line seconds later, and told before that the
  // player doesn't hear: so it is told again with every time it tells (below)
  const subtitles = useCallback(
    (shown) => {
      isBare.current = !(shown && wantsTitles.current);
      command(isBare.current ? 'unloadModule' : 'loadModule', ['captions']);
    },
    [command],
  );

  const watch = useCallback((hear) => {
    watchers.current.add(hear);
    hear(said.current);
    return () => watchers.current.delete(hear);
  }, []);
  const seek = useCallback((second) => command('seekTo', [second, true]), [command]);
  const mute = useCallback((muted) => command(muted ? 'mute' : 'unMute'), [command]);
  /** Its subtitles in a language, or none (null). */
  const captions = useCallback(
    (language) => {
      wantsTitles.current = Boolean(language);
      setTitled(wantsTitles.current);
      subtitles(true);
      if (language) command('setOption', ['captions', 'track', { languageCode: language }]);
    },
    [command, subtitles],
  );

  useEffect(() => {
    if (!hasPlayer) return undefined;
    const greets = setInterval(greet, GREETS_MS);
    let stands;
    const goesOn = () => {
      const { playerState, currentTime, duration, videoLoadedFraction } = said.current;
      if (playerState !== BUFFERING) return;
      if ((asks.current || now.current === 'plays') && videoLoadedFraction * duration > currentTime + 1) {
        asks.current = true;
        command('pauseVideo');
        command('playVideo');
      }
      stands = setTimeout(goesOn, STANDS_MS);
    };
    const heard = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      let event, info;
      try {
        ({ event, info } = JSON.parse(e.data));
      } catch {
        return;
      }
      if (event === 'onAutoplayBlocked' && asks.current) {
        asks.current = false;
        giveUp();
      }
      if (!info) return;
      const isFirst = said.current.playerState === undefined;
      said.current = { ...said.current, ...info };
      watchers.current.forEach((hear) => hear(said.current));
      clearInterval(greets);
      if (isFirst) command('addEventListener', ['onAutoplayBlocked']);
      // As long as it still counts as pressed, one of those tells it
      if (isFirst && info.playerState !== undefined && now.current === 'comes' && !tries.current.length) begin();
      if (info.currentTime !== undefined && isBare.current) subtitles(false);
      if (info.currentTime && (now.current === 'plays' || now.current === 'paused')) tell.current.onTime?.(info.currentTime);
      if (info.playerState !== undefined) hears(info.playerState);
    };
    const hears = (state) => {
      clearTimeout(stands);
      if (state === BUFFERING) {
        // It heard the press. Stop the retries and leave any stall to goesOn.
        rest();
        stands = setTimeout(goesOn, STANDS_MS);
        // Though it was given up, it comes
        if (asks.current) happens('asked');
        if (now.current !== 'still') wait(true);
      }
      if (state === UNSTARTED && now.current === 'comes') wait(true, UNSTARTED_MS);
      if (state === PLAYING) {
        rest();
        const isStopped = now.current === 'still' && !asks.current;
        if (isStopped || (isHeld.current && now.current !== 'plays')) {
          wait(asks.current);
          command('pauseVideo');
          return;
        }
        asks.current = false;
        happens('begun');
        wait(false);
      }
      // Held back, or set going again (goesOn), it says so too
      if ((state === PAUSED || state === UNSTARTED) && !asks.current) {
        happens('stopped');
        wait(false);
      }
      if (state !== ENDED) return;
      wait(false);
      happens(tell.current.onEnd ? 'stopped' : 'ended');
      if (tell.current.onEnd) tell.current.onEnd(stop);
      else setFrom(null);
    };
    window.addEventListener('message', heard);
    return () => {
      window.removeEventListener('message', heard);
      rest();
      clearInterval(greets);
      clearTimeout(stands);
      wait(false);
      said.current = {};
      goesTo.current = null;
      [asks, isLoaded, isMuted].forEach((one) => (one.current = false));
      if (now.current === 'comes') happens('taken');
    };
  }, [hasPlayer, stop, wait, rest, greet, command, subtitles, begin, happens, giveUp]);

  // What it is in may be put out of sight as a whole (the list, once a search is answered): it would be heard and not seen
  useEffect(() => {
    if (!hasPlayer) return undefined;
    // Only what has been in sight can go out of it: it may be told of before it has a size
    let wasSeen = false;
    const watch = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) wasSeen = true;
      // Taken away at its end it has no size either
      else if (wasSeen && frame.current) stop();
    });
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, [hasPlayer, stop]);

  const begun = is === 'plays' || is === 'paused';
  return {
    is,
    on: begun || is === 'comes',
    begun,
    isOver: is === 'over',
    isWaiting,
    hasPlayer,
    play,
    pause,
    ready,
    holdBack,
    isPlaying: () => now.current === 'plays',
    stop,
    subtitles,
    watch,
    seek,
    captions,
    mute,
    isTitled,
    frame: hasPlayer && {
      ref: frame,
      title: talk.title,
      // Without YouTube's bar of controls: the site has its own under the picture (FilmBar.jsx)
      src: `${PLAYER}/embed/${talk.youtube}?playsinline=1&rel=0&controls=0&enablejsapi=1&start=${from}`,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
      referrerPolicy: 'strict-origin-when-cross-origin',
      onLoad: () => (isLoaded.current = true),
    },
  };
}
