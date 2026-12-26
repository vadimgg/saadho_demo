import { useTalksContext } from './TalksContext.js';
import { leftAt, placeIn, useKept } from './kept.js';
import { useFilm } from './useFilm.js';

/**
 * A talk's film as a card or the talk's page holds it: it goes on from where it was left on this
 * device, if the feature "resume" is on, or from a second it is given. onTime(second): told as it plays.
 * Returns the props of its <Film>: { talk, film, from, done, label }.
 */
export function useTalkFilm(talk, at, onTime) {
  const { words, features } = useTalksContext();
  const kept = useKept();
  const film = useFilm({
    talk,
    onTime: (second) => {
      if (features.resume) leftAt(talk, second);
      onTime?.(second);
    },
  });
  return { talk, film, label: words.card.play, ...(features.resume && placeIn(kept, talk)), ...(at !== undefined && { from: at }) };
}
