import { memo, useLayoutEffect, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useIsCut } from '#components/talks/useIsCut.js';
import { usePlaying } from '#components/talks/usePlaying.js';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import { beginsWith, lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { CardHead } from './CardHead.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { FaceTells } from './FaceTells.jsx';
import { useWayOn } from './useWayOn.jsx';
import './card-below.css';

/**
 * A talk among the others: its film, its subjects and title, and the first lines of what it is about. "Read on" puts all
 * of the words in their place, in a box that scrolls: the card grows downward, and the film stays whole and plays on.
 */
export const CardBelow = memo(function CardBelow({ talk, goOn, soon }) {
  const { words } = useTalksContext();
  const [isOpen, setOpen] = useState(false);
  const card = useRef(null);
  const box = useRef(null);
  const door = useRef(null);
  const told = useRef(null);
  const { says, isCut } = useIsCut(beginsWith(talk), { held: isOpen });
  const playing = usePlaying(talk);
  const { film: own, ...place } = playing.film;
  const film = { film: own, ...place, ...(!own.on && goOn) };
  useLayoutEffect(() => arrives(card.current), []);
  const { sign, theater } = useWayOn({ talk, playing, film: own, box, isOpen: false, turn: () => {} });

  // The keyboard goes to what has come, and back to what brought it. After a press by hand nothing is ringed
  function turn(press) {
    setOpen(!isOpen);
    if (isByKeys(press)) requestAnimationFrame(() => (isOpen ? door : told).current?.focus({ preventScroll: true }));
  }

  return (
    <article
      className={cx('card-below', isOpen && 'is-open')}
      ref={card}
      data-talk={talk.id}
      data-next
      data-cut={isCut || undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !isOpen) return;
        e.stopPropagation();
        turn({ detail: 0 });
      }}
    >
      <div className="card-below__film" ref={box} style={{ '--tint': talk.tint }}>
        <Film {...film} soon={soon}>
          {sign}
          <span className="face__length t-meta">{film.film.done ? say(words.talk.goOnFrom, { time: timeOf(film.from) }) : lengthInWords(talk.seconds, words.list)}</span>
        </Film>
      </div>
      <CardHead talk={talk} />
      {isOpen ? (
        <>
          <div className="card-below__all">
            <FaceTells face={{ talk, isOpen, told }} subjects={false} dated={false} />
          </div>
          <div className="card-below__foot">
            <button type="button" className="card-below__less t-meta" onClick={turn}>
              {words.read.readLess}
            </button>
          </div>
        </>
      ) : (
        <FaceFirst face={{ talk, says, isCut, isOpen, door, turn }} />
      )}
      {theater}
    </article>
  );
});
