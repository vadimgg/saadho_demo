/**
 * The talks on show in the pieces they are read in: [{ key, time, talks }], `time` where a piece has a
 * name to stand over it (a year, or the time the list was begun at). A piece begins where the reader
 * landed, so newer talks added before it never push it out of its columns; and byYear, with each year.
 * began: { at, time } or null (src/sections/Talks/more/README.md)
 */
export function piecesOf(talks, began, byYear) {
  const pieces = [];
  talks.forEach((talk, i) => {
    const year = talk.published.slice(0, 4);
    const landed = i === began?.at;
    const turns = byYear && year !== talks[i - 1]?.published.slice(0, 4);
    if (!i || landed || turns) {
      const time = landed ? began.time : turns ? year : null;
      pieces.push({ key: time ?? 'all', time, talks: [] });
    }
    pieces.at(-1).talks.push(talk);
  });
  return pieces;
}
