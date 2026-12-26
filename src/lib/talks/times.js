/* A list of talks by the time they were put up: its years and months, and where in it a time begins.
   A time is "2021" or "2021-03", as the address says it. Every list here is newest first. */

const TIME = /^20\d\d(-(0[1-9]|1[0-2]))?$/;

/** A time as an address gives it, or null if it is none. */
export const timeIn = (text) => (TIME.test(text ?? '') ? text : null);

/**
 * The years there are talks from, each with its months: [{ key: '2021', count, at, months: [{ key:
 * '2021-12', count, at }] }]. at: how many talks of the list stand before its first
 */
export function timesOf(talks) {
  const years = [];
  const into = (list, key, at, more) => {
    if (list.at(-1)?.key !== key) list.push({ key, count: 0, at, ...more });
    const time = list.at(-1);
    time.count++;
    return time;
  };
  talks.forEach(({ published }, at) => {
    const year = into(years, published.slice(0, 4), at, { months: [] });
    into(year.months, published.slice(0, 7), at);
  });
  return years;
}

/** How many talks stand before the first of a time, or before the first older one where it has none.
    0 where nothing is as old: the list begins at its beginning. */
export function startAt(talks, time) {
  if (!time) return 0;
  return Math.max(0, talks.findIndex(({ published }) => published.slice(0, time.length) <= time));
}

/** So few that a press of their own would be a poor one: after a jump they come with those next to them. */
const A_FEW = 3;

/**
 * The part of a list on show: { first, end }, as slice takes them.
 * at:     where it began (startAt)
 * step:   how many are shown at first;  lead: how many more where it begins with the newest of all
 * newer, older: how many have been added since, before it and after it
 */
export function partOf(total, { at, step, lead = 0, newer = 0, older = 0 }) {
  if (!at) return { first: 0, end: Math.min(total, step + lead + older) };
  const [first, end] = [at - newer, at + step + older];
  return { first: newer && first <= A_FEW ? 0 : first, end: end + A_FEW >= total ? total : end };
}
