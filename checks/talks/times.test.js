import { describe, expect, it } from 'vitest';
import { NOTHING, addressOf, readAddress } from '#lib/talks/address.js';
import { partOf, startAt, timeIn, timesOf } from '#lib/talks/times.js';
import { timeInWords } from '#lib/talks/tell.js';
import { piecesOf } from '#studies/talks/piecesOf.js';

const talks = ['2026-12-08', '2026-12-01', '2026-10-30', '2024-05-02', '2021-12-31', '2021-03-10', '2021-03-01', '2019-01-01'].map((published) => ({ published }));

describe('the times of a list', () => {
  it('are its years and months, with how many talks and where they begin', () => {
    const times = timesOf(talks);
    expect(times.map(({ key, count, at }) => [key, count, at])).toEqual([['2026', 3, 0], ['2024', 1, 3], ['2021', 3, 4], ['2019', 1, 7]]);
    expect(times[2].months).toEqual([{ key: '2021-12', count: 1, at: 4 }, { key: '2021-03', count: 2, at: 5 }]);
    expect(timesOf([])).toEqual([]);
  });
  it('begin at their first talk', () => {
    expect(startAt(talks, null)).toBe(0);
    expect(startAt(talks, '2021')).toBe(4);
    expect(startAt(talks, '2021-03')).toBe(5);
    expect(startAt(talks, '2019')).toBe(7);
  });
  it('that have none begin at the next older, and where nothing is so old, at the newest', () => {
    expect(startAt(talks, '2023')).toBe(4);
    expect(startAt(talks, '2021-11')).toBe(5);
    expect(startAt(talks, '2018')).toBe(0);
  });
  it('are told in words', () => expect([timeInWords('2021'), timeInWords('2021-03'), timeInWords('2021-03', { short: true })]).toEqual(['2021', 'March 2021', 'Mar']));
});

describe('the part on show', () => {
  it('is the first talks, and those added', () => {
    expect(partOf(449, { at: 0, step: 12, lead: 1 })).toEqual({ first: 0, end: 13 });
    expect(partOf(449, { at: 0, step: 12, lead: 1, older: 24 })).toEqual({ first: 0, end: 37 });
    expect(partOf(9, { at: 0, step: 12 })).toEqual({ first: 0, end: 9 });
  });
  it('begins further on after a jump, no longer than at first, and grows both ways', () => {
    expect(partOf(449, { at: 344, step: 12, lead: 1 })).toEqual({ first: 344, end: 356 });
    expect(partOf(449, { at: 344, step: 12, newer: 24, older: 12 })).toEqual({ first: 320, end: 368 });
    expect(partOf(449, { at: 436, step: 12, newer: 480, older: 12 })).toEqual({ first: 0, end: 449 });
    // The last talk of all, and the first two, without a press of their own
    expect(partOf(449, { at: 436, step: 12 })).toEqual({ first: 436, end: 449 });
    expect(partOf(449, { at: 14, step: 12, newer: 12 })).toEqual({ first: 0, end: 26 });
    expect(partOf(449, { at: 2, step: 12 })).toEqual({ first: 2, end: 14 });
  });
});

describe('the address', () => {
  const read = (search) => readAddress({ pathname: '/talks', search }, { base: '/talks', topics: [] });
  it('says where the list begins, and is read as the same', () => {
    expect(addressOf({ ...NOTHING, from: '2021-03' }, '/talks', '?more=years')).toBe('/talks?more=years&from=2021-03');
    expect(read('?from=2021')).toEqual({ ...NOTHING, from: '2021' });
    expect(addressOf(NOTHING, '/talks', '?from=2021')).toBe('/talks');
  });
  it('is not heeded where it is no time', () => {
    for (const not of ['', 'x', '21', '2021-13', '2021-3', '1998', '2021-03-01']) expect(timeIn(not)).toBe(null);
    expect(read('?from=yesterday')).toEqual(NOTHING);
  });
});

describe('the pieces a list is read in', () => {
  const told = (...given) => piecesOf(...given).map(({ time, talks }) => [time, talks.length]);
  it('are the years', () => expect(told(talks, null, true)).toEqual([['2026', 3], ['2024', 1], ['2021', 3], ['2019', 1]]));
  it('or one, broken where the reader landed', () => {
    expect(told(talks, null)).toEqual([[null, 8]]);
    expect(told(talks.slice(4), { at: 0, time: '2021' })).toEqual([['2021', 4]]);
    expect(told(talks.slice(2), { at: 3, time: '2021-03' })).toEqual([[null, 3], ['2021-03', 3]]);
    expect(told(talks.slice(2), { at: 3, time: '2021-03' }, true)).toEqual([['2026', 1], ['2024', 1], ['2021', 1], ['2021-03', 2], ['2019', 1]]);
  });
});
