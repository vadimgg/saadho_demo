import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';
import { useTheater } from '#components/talks/theater/useTheater.jsx';

/**
 * The way into the theater as a card of the list has it: on the still, and under the film that plays. The open card has none. The
 * keyboard comes back to the one of them that is in sight (ref). Gone in from the open card, it is closed behind the theater: one comes back
 * to the film.
 * isNamed: the sign on the still says its name
 * Returns { sign, foot: FaceCard's;  way: FaceSays';  theater: to be drawn within the card }; nothing for a talk without words to read
 */
export function useWayOn(face, { isNamed } = {}) {
  const { talk, playing, film, box, isOpen, turn } = face;
  const theater = useTheater({ talk, playing, from: film.from, box, card: { isThere: () => isOpen && turn() } });
  if (!theater) return {};
  return { ...waysOn(face, theater, { isNamed }), theater: theater.drawn };
}

/**
 * What of it is drawn on a card, where the theater is known.
 * theater: useTheater's { to, ref };  isNamed: as above
 * moment: where it leads before the film is there (useTheater, `to`), if not to its beginning, or where it was left. The sign tells when that is
 */
export function waysOn({ talk, isOpen, playing }, { to, ref }, { isNamed, moment }) {
  const { isOn } = playing;
  const way = to(isOn ? undefined : moment);
  return {
    way: { ...to(), ref },
    sign: <TheaterSign talk={talk} isNamed={isNamed} at={moment?.at} {...way} ref={isOpen || isOn ? undefined : ref} inert={isOn} />,
    foot: <Foot talk={talk} />,
  };
}

function Foot({ talk }) {
  const { words } = useTalksContext();
  return <TalkOnward talk={talk} label={words.card.open} second />;
}
