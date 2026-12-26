import { describe, expect, test } from 'vitest';
import { groundUnder } from '#nav/tabbar/useGround.js';

/* What the bottom bar turns dark over. A line is what lies at four places across the bar, a letter
   each: . the paper, d a dark section, p a picture. */
const KINDS = { '.': [], d: ['dark'], p: ['picture'] };
const line = (places) => [...places].map((place) => new Set(KINDS[place]));
const over = (drawings, words, now = 'light') => groundUnder(line(drawings), line(words), now);

describe('the ground under the bottom bar', () => {
  test.each([
    ['a film as wide as the screen, or two side by side', 'pppp'],
    ['a film with its words beside it', 'pp..'],
    ['a film with its words before it', '..pp'],
  ])('is a picture over %s', (_, places) => {
    expect(over(places, places)).toBe('picture');
  });

  test.each([
    ['at the start of a row', 'p...'],
    ['at the end of a row, or drawn back into its card’s corner', '...p'],
    ['in the middle, one in each column', '.pp.'],
  ])('is the paper over a small still %s', (_, places) => {
    expect(over(places, places)).toBe('light');
  });

  test('is a picture as soon as one is under the words, and until it is gone from under the drawings', () => {
    expect(over('....', 'pppp')).toBe('picture');
    expect(over('pppp', '....', 'picture')).toBe('picture');
    expect(over('....', '....', 'picture')).toBe('light');
  });

  test('stays what it was while the edge of a dark section is on the bar', () => {
    expect(over('....', 'dddd', 'light')).toBe('light');
    expect(over('dddd', 'dddd', 'light')).toBe('dark');
    expect(over('....', 'dddd', 'dark')).toBe('dark');
    expect(over('....', '....', 'dark')).toBe('light');
  });

  test('is dark at once where a dark section follows a picture', () => {
    expect(over('....', 'dddd', 'picture')).toBe('dark');
  });
});
