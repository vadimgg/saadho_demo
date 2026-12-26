import { expect, test } from 'vitest';
import { readPace } from '#lib/pace.js';

test('a time means the same as it is written and as the build shortens it', () => {
  for (const [written, built, ms] of [['620ms', '.62s', 620], ['1200ms', '1.2s', 1200], ['60ms', '60ms', 60], ['0ms', '0s', 0]]) {
    expect(readPace(written).ms).toBeCloseTo(ms);
    expect(readPace(built).ms).toBeCloseTo(ms);
  }
});

test('the curve is read too, and says how far along a motion is', () => {
  const pace = readPace('.74s cubic-bezier(.62, 0, .2, 1)');
  expect(pace.ms).toBeCloseTo(740);
  expect(pace.css).toBe('cubic-bezier(0.62, 0, 0.2, 1)');
  expect(pace.at(0)).toBe(0);
  expect(pace.at(1)).toBe(1);
  expect(pace.timeAt(pace.at(0.3))).toBeCloseTo(0.3, 4);
});

test('without a curve it is even, and without anything it takes no time', () => {
  expect(readPace('300ms').at(0.25)).toBeCloseTo(0.25, 4);
  expect(readPace('').ms).toBe(0);
});
