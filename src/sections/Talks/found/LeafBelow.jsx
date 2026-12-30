import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { arrivesHere } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { Film } from '#components/talks/Film.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { usePlaying } from '#components/talks/usePlaying.js';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { lengthInWords, monthOf, say, timeOf } from '#lib/talks/tell.js';
import { CardHead } from '../card/CardHead.jsx';
import { FoundLine } from './FoundLine.jsx';
import { FoundParts, partsOf } from './FoundParts.jsx';
import { bestOf } from './told.js';
import { useFinds } from './useFinds.js';
import { useSaid } from './useSaid.js';
import { useWayFound } from './useWayFound.jsx';
import { useWholeParts } from './useWholeParts.js';
import '../card/card-below.css';
import './card-leaf.css';

/** This long (ms) a press waits for the words said to be fetched, so that they open whole. */
const PATIENCE = 600;
/** How many moments stand on an open card before "All 29 times": one more alone isn't worth a press. */
const few = (all) => (all > 4 ? 3 : 4);

/**
 * A talk that was found, as the card of the list (../card/CardBelow.jsx): where that has the first lines of what it is
 * about, this has the words that were found, and "Details" in the place of "Read on". It opens all of what was found below
 * the film, which stays whole: a moment that is pressed plays there.
 * hit, talk, asked: as the answer and the page give them (README.md)
 * kind:         only talks found in this kind of place are shown: it is what the card tells, and opens with
 * isOpen, turn: whether it is open, and turn(id), which asks for the other
 * onFilm(id, on): its film is there, or no longer
 */
export function LeafBelow({ hit, talk, asked, kind, isOpen, turn, onFilm }) {
  const { words } = useTalksContext();
  const card = useRef(null);
  const box = useRef(null);
  const door = useRef(null);
  const told = useRef(null);
  const [byKeys, setByKeys] = useState(false);
  const finds = useFinds(hit, talk, asked, kind);
  const best = bestOf(finds, kind);
  const playing = usePlaying(talk);
  const { film: own, ...place } = playing.film;
  // The film is never put aside here, so nothing has to hold it
  const way = useWayFound({ face: { talk, playing, film: own, box, isOpen: false, hold: () => {} }, finds, tells: best, asked });
  const said = useSaid(finds.said, isOpen, { few });
  useWholeParts(told, isOpen, '.found-parts__part');
  useLayoutEffect(() => arrivesHere(card.current), []);

  // The keyboard goes to what has come, and back to what brought it. After a press by hand nothing is ringed
  function press(keys) {
    setByKeys(keys);
    turn(hit.id);
  }
  const was = useRef(isOpen);
  useEffect(() => {
    if (was.current === isOpen) return;
    was.current = isOpen;
    if (byKeys) (isOpen ? told : door).current?.focus({ preventScroll: true });
  }, [isOpen, byKeys]);

  async function open(e) {
    const keys = isByKeys(e);
    await Promise.race([said.read(), new Promise((late) => setTimeout(late, PATIENCE))]);
    if (card.current) press(keys);
  }
  function goTo(at) {
    own.play(at);
    box.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  const { on } = own;
  useEffect(() => {
    if (!on) return undefined;
    onFilm?.(hit.id, true);
    return () => onFilm?.(hit.id, false);
  }, [on, hit.id, onFilm]);

  return (
    <article
      className={cx('card-below card-leaf', isOpen && 'is-open')}
      ref={card}
      data-talk={talk.id}
      data-next
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !isOpen) return;
        e.stopPropagation();
        press(true);
      }}
    >
      <div className="card-below__film" ref={box} style={{ '--tint': talk.tint }}>
        <Film film={own} {...place}>
          {way.sign}
          <span className="face__length t-meta">{own.done ? say(words.talk.goOnFrom, { time: timeOf(place.from) }) : lengthInWords(talk.seconds, words.list)}</span>
        </Film>
      </div>
      <CardHead talk={talk}>
        <Marked text={talk.title} marks={finds.title} />
      </CardHead>
      {isOpen ? (
        <>
          <div className="card-below__all">
            <SoftScroll className="card-leaf__told" label={words.card.aboutTalk} ref={told}>
              <FoundParts parts={partsOf({ talk, finds, said, goTo, way: way.moment, first: [kind, 'said'] })}>
                <p className="card-leaf__when t-meta">{monthOf(talk.published)}</p>
              </FoundParts>
            </SoftScroll>
          </div>
          <div className="card-below__foot">
            <button type="button" className="card-below__less t-meta" onClick={(e) => press(isByKeys(e))}>
              {words.read.readLess}
            </button>
          </div>
        </>
      ) : (
        <div className="card-leaf__shut">
          <FoundLine tells={best} {...way.line}>
            <span className="card-leaf__sign t-meta" aria-hidden="true">
              {words.card.details}
              <BrushLine />
            </span>
          </FoundLine>
          <button type="button" className="card-leaf__door" ref={door} aria-expanded={isOpen} onClick={open}>
            <span className="visually-hidden">
              {words.card.details}: {talk.title}
            </span>
          </button>
        </div>
      )}
      {way.theater}
    </article>
  );
}
