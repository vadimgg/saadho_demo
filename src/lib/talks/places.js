/* Where a talk was found: the two searches (search.js, said.js) put together, each talk once.

   A place is one of five kinds. A talk has one of each at most: its best. */

export const KINDS = ['title', 'subject', 'description', 'question', 'said'];

/**
 * The two answers, { talks, isGuess, … } each, without the guess of the one where the other has the word
 * itself: "camel" is not "came" when it is said in a film.
 */
export function surer(found, said) {
  const nothing = { talks: [], subjects: [], near: null };
  if (found.isGuess && !said.isGuess && said.talks.length) return [{ ...found, ...nothing }, said];
  if (said.isGuess && !found.isGuess && found.talks.length) return [found, { ...said, ...nothing }];
  return [found, said];
}

/**
 * found: the talks of search.js (find), the best first;  said: those of said.js, the best first
 * Returns { all, counts }: every talk once as { id, places: [{ kind, … as the search gives it }] }, its
 * strongest place first; and how many talks have each kind of place, with `all`. A talk that is only
 * said comes after those found in what is written of them.
 */
export function together(found, said) {
  const inFilm = new Map(said.map((hit) => [hit.id, { kind: 'said', ...hit }]));
  const written = new Set(found.map(({ id }) => id));
  const all = [
    ...found.map(({ id, places }) => ({ id, places: [...places, ...(inFilm.has(id) ? [inFilm.get(id)] : [])] })),
    ...said.filter(({ id }) => !written.has(id)).map(({ id }) => ({ id, places: [inFilm.get(id)] })),
  ];
  const counts = { all: all.length, ...Object.fromEntries(KINDS.map((kind) => [kind, all.filter((one) => placeOf(one, kind)).length])) };
  return { all, counts };
}

const placeOf = ({ places }, kind) => places.find((place) => place.kind === kind);

/** Only the talks with one kind of place, which then leads in each of them; without a kind, all. */
export function onlyIn({ all }, said, kind) {
  if (!kind) return all;
  const some = all.filter((one) => placeOf(one, kind)).map((one) => ({ ...one, places: [placeOf(one, kind), ...one.places.filter((place) => place.kind !== kind)] }));
  if (kind !== 'said') return some;
  // The best said first, whatever else they have
  const order = new Map(said.map(({ id }, i) => [id, i]));
  return some.sort((a, b) => order.get(a.id) - order.get(b.id));
}
