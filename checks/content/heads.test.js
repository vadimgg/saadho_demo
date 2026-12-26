import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/* The heads being tried on the talks (src/studies/talks) lead to subjects by their keys, and lay a
   painting or a sign to each place: a slip in one would only leave it out, unseen. */
const read = (path) => parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const { places, lands, marks, hours, poem } = read('content/site/talks.yaml');
const { topics, tags } = read('content/site/taxonomy.yaml');
const paintings = read('src/studies/assets/images.yaml');

const keysOf = (list) => (Array.isArray(list) ? list.map((one) => one.key) : Object.keys(list));
const missing = (keys, known) => keys.filter((key) => !known.includes(key));

test('each place holds topics that are there, and each topic stands in one place', () => {
  const placed = places.flatMap((place) => place.subjects);
  expect(missing(placed, keysOf(topics))).toEqual([]);
  expect(missing(keysOf(topics), placed)).toEqual([]);
  expect(new Set(placed).size).toBe(placed.length);
});

test('each place has its painting', () => {
  expect(lands.paintings).toHaveLength(places.length);
  expect(missing(lands.paintings, Object.keys(paintings))).toEqual([]);
});

test('each place has its sign', () => {
  expect(marks.signs).toHaveLength(places.length);
  expect(missing(marks.signs, Object.keys(paintings))).toEqual([]);
});

test('each place has its hour', () => {
  expect(hours.paintings).toHaveLength(places.length);
  expect(missing(hours.paintings, Object.keys(paintings))).toEqual([]);
});

test('each word of the poem leads to a subject', () => {
  expect(missing(poem.lines.flatMap(Object.values), [...keysOf(topics), ...keysOf(tags)])).toEqual([]);
});
