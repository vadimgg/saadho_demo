import { describe, expect, it } from 'vitest';
import { excerpt } from '#lib/talks/excerpt.js';

const told = (pieces) => pieces.map(({ text, marked }) => (marked ? `[${text}]` : text)).join('');
const TEXT = 'He says that whoever sits with the breath each morning will find the mind quiet by itself, and that nothing has to be forced.';
const at = (word) => [TEXT.indexOf(word), TEXT.indexOf(word) + word.length];

describe('a text cut to what was found in it', () => {
  it('is whole when there is room, with the words found marked', () => {
    expect(told(excerpt('Can Money and Devotion Live Together?', [[4, 9]]))).toBe('Can [Money] and Devotion Live Together?');
    expect(told(excerpt('No word of it'))).toBe('No word of it');
  });
  it('is cut round the first word found, never in a word', () => {
    const cut = told(excerpt(TEXT, [at('mind')], 60));
    expect(cut).toMatch(/^… .*\[mind\].* …$/);
    for (const word of cut.replace(/[[\]…]/g, '').trim().split(/\s+/)) expect(TEXT.split(' ')).toContain(word);
  });
  it('keeps the beginning or the end when the word stands there', () => {
    expect(told(excerpt(TEXT, [at('says')], 30))).toMatch(/^He \[says\] that .* …$/);
    expect(told(excerpt(TEXT, [at('forced')], 40))).toMatch(/^… .*\[forced\]\.$/);
  });
  it('marks words given in any order, and leaves out those beyond the cut', () => {
    expect(told(excerpt(TEXT, [at('breath'), at('says')], 200))).toContain('He [says] that whoever sits with the [breath] each');
    expect(told(excerpt(TEXT, [at('says'), at('forced')], 40))).not.toContain('forced');
  });
});
