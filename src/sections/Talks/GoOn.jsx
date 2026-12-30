import { useState } from 'react';
import { PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { leftAt } from '#components/talks/kept.js';
import { useFilm } from '#components/talks/useFilm.js';
import { say, timeOf } from '#lib/talks/tell.js';
import './go-on.css';

/** Those closed by their ×, until the page is loaded anew. */
const closed = new Set();
/** So near its end a film's place is forgotten (kept.js), which would take this away while it still plays: in s. */
const NEARLY_OVER = 30;

/**
 * The talk that was left part way on this device, as a small film in the window's lower corner: play and pause at its
 * upper left, a × at its upper right. It plays where it is; a press anywhere else on it opens the talk's page.
 * from: the second it goes on from;  done: how much has been watched, in %
 */
export function GoOn(goOn) {
  const [, redraw] = useState(0);
  const { id } = goOn.talk;
  if (closed.has(id)) return null;
  const close = () => {
    closed.add(id);
    redraw((n) => n + 1);
  };
  // Another talk is another player
  return <Corner key={id} {...goOn} close={close} />;
}

function Corner({ talk, from, done, close }) {
  const { words } = useTalksContext();
  const film = useFilm({
    talk,
    onTime: (second) => second < talk.seconds - NEARLY_OVER && leftAt(talk, second),
    onEnd: (stop) => {
      stop();
      leftAt(talk, talk.seconds);
    },
  });
  return (
    <div className="go-on arrive">
      <TalkStill talk={talk} done={film.on ? undefined : done} soon className="go-on__still">
        {film.frame && <iframe key={talk.id} className="go-on__frame" data-begun={film.begun || undefined} tabIndex={-1} {...film.frame} />}
      </TalkStill>
      <a className="go-on__open" data-next href={`/talks/${talk.id}`} aria-label={`${words.list.goOn} ${say(words.list.goOnAt, { time: timeOf(from) })}: ${talk.title}`} />
      <button type="button" className="go-on__tool go-on__play" aria-label={film.on ? words.card.pause : words.card.play} onClick={() => (film.on ? film.pause() : film.play(film.hasPlayer ? undefined : from))}>
        {film.on ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M9 6v12M15 6v12" />
          </svg>
        ) : (
          <PlayIcon />
        )}
      </button>
      <button type="button" className="go-on__tool go-on__close" aria-label={words.sharing.close} onClick={close}>
        <PenIcon name="close" />
      </button>
    </div>
  );
}
