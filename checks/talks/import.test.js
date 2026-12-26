import { describe, expect, test } from 'vitest';
import { splitDescription } from '../../scripts/talks/description.js';
import { fromTitle, languageOf } from '../../scripts/talks/language.js';
import { freeSlug, slugOf } from '../../scripts/talks/slug.js';
import { splitTitle } from '../../scripts/talks/title.js';
import { transliterate } from '../../scripts/talks/transliterate.js';

/* The importer's reading of the sheet: a title, a slug, a description, a language. */

describe('a title', () => {
  test.each([
    ['Why Your Spiritual Path Is Making Your Job Feel Heavier | Gurudev Sri Anish | Satsang', { title: 'Why Your Spiritual Path Is Making Your Job Feel Heavier' }],
    ['When All Your Desires Disappear — Is It a Crisis or a Blessing? | Gurudev Sri Anish | ASK #59', { title: 'When All Your Desires Disappear — Is It a Crisis or a Blessing?', subtitle: 'ASK #59' }],
    ['#87 | Live Sunday Satsang | Gurudev Sri Anish | 29th Nov | English', { title: 'Live Sunday Satsang', subtitle: '#87 · 29th Nov' }],
    ['गृहस्त जीवन में ध्यान कैसे करें ? Gurudev Sri Anish | Saadho | Mustard Seeds', { title: 'गृहस्त जीवन में ध्यान कैसे करें ?', subtitle: 'Mustard Seeds' }],
    ['हर साधक की समस्या - साधना और career में संतुलन कैसे लाए?  गुरुदेव श्री अनीश सत्संग', { title: 'हर साधक की समस्या - साधना और career में संतुलन कैसे लाए?' }],
    ['Why Is the West So Lonely? | Spiritual View', { title: 'Why Is the West So Lonely?', subtitle: 'Spiritual View' }],
    ['Gurudev Sri Anish at Stanford: The Intelligence AI Can’t Reach | Full Talk', { title: 'Gurudev Sri Anish at Stanford: The Intelligence AI Can’t Reach', subtitle: 'Full Talk' }],
    ['🕉️ चातुर्मास का लाभ कैसे उठाएं? | Chaturmas Spiritual Significance', { title: 'चातुर्मास का लाभ कैसे उठाएं?', subtitle: 'Chaturmas Spiritual Significance' }],
    ['Who Am I? Gurudev Sri Anish Answers', { title: 'Who Am I?' }],
    ['What is Death? Talks with Gurudev Sri Anish', { title: 'What is Death?' }],
    ['Mental Health Hacks by Gurudev Sri Anish | On World Mental Health Day', { title: 'Mental Health Hacks', subtitle: 'On World Mental Health Day' }],
    ['Janmashtami Satsang with Gurudev Sri Anish', { title: 'Janmashtami Satsang' }],
    ['मैं कौन हूँ ? Mustard Seeds', { title: 'मैं कौन हूँ ?', subtitle: 'Mustard Seeds' }],
    ['Dr. Karan Singh in Conversation with Gurudev Sri Anish', { title: 'Dr. Karan Singh in Conversation with Gurudev Sri Anish' }],
    ['What are the laws of life 🙏🏻', { title: 'What are the laws of life' }],
  ])('%s', (raw, expected) => {
    expect(splitTitle(raw)).toEqual(expected);
  });
});

describe('a description', () => {
  test('a summary and numbered questions, one over several lines', () => {
    const text = 'Gurudev explains.\n\nQuestions in this video:\n1. First?\n2. Second\nover two lines?\n3. Third?';
    expect(splitDescription(text)).toEqual({ summary: 'Gurudev explains.', questions: ['First?', 'Second over two lines?', 'Third?'] });
  });
  test('a summary alone, and nothing at all', () => {
    expect(splitDescription('Only this.')).toEqual({ summary: 'Only this.' });
    expect(splitDescription(null)).toEqual({});
  });
  test('the stars of Markdown are not part of a question', () => {
    expect(splitDescription('S.\n\nQuestions in this video:\n1. *Is it?* *Or not?*').questions).toEqual(['Is it? Or not?']);
  });
});

describe('Hindi in Latin letters', () => {
  test.each([
    ['ध्यान', 'dhyan'], ['शिव', 'shiv'], ['क्रोध', 'krodh'], ['समझना', 'samajhna'], ['कमल', 'kamal'], ['करना', 'karna'],
    ['असत्य', 'asatya'], ['अहंकार', 'ahankar'], ['उद्देश्य', 'uddeshya'], ['ज्ञान', 'gyan'], ['माँ', 'maa'], ['कैसे', 'kaise'],
  ])('%s is %s', (word, said) => {
    expect(transliterate(word).trim()).toBe(said);
  });
});

describe('a slug', () => {
  test('keeps the little words and ends where the title has a natural end', () => {
    expect(slugOf('What is Death? Why do we fear Death?')).toBe('what-is-death-why-do-we-fear-death');
    expect(slugOf('How to Step Out of the Drama While It’s Still Playing')).toBe('how-to-step-out-of-the-drama');
    expect(slugOf('क्रोध को कैसे पकड़ें? गुरुदेव के 3 सूत्र')).toBe('krodh-ko-kaise-pakden-gurudev-ke-3-sutra');
  });
  test('keeps a part number', () => {
    expect(slugOf('How to tame the monkey mind', 'Part 2')).toBe('how-to-tame-the-monkey-mind-part-2');
  });
  test('is never over 60 letters', () => {
    expect(slugOf('Extraordinarily '.repeat(8)).length).toBeLessThanOrEqual(60);
  });
  test('is made free of one that is there', () => {
    expect(freeSlug('kama', new Set(['kama', 'kama-2']))).toBe('kama-3');
  });
});

describe('the language', () => {
  test('the title says it', () => {
    expect(fromTitle('Chakra Meditation | Guided Meditation in Hindi')).toBe('hi');
    expect(fromTitle('#87 | Live Sunday Satsang | English')).toBe('en');
    expect(fromTitle('Plain title')).toBeNull();
  });
  test('the title wins over YouTube, and English written in Hindi letters over both', () => {
    expect(languageOf({ title: 'A talk | English', youtube: 'hi', share: null })).toMatchObject({ language: 'en', how: 'title' });
    expect(languageOf({ title: 'A talk', youtube: 'hi', share: 0.7 })).toMatchObject({ language: 'en', how: 'captions' });
    expect(languageOf({ title: 'A talk', youtube: 'hi', share: 0.2 })).toMatchObject({ language: 'hi', how: 'youtube' });
    expect(languageOf({ title: 'A talk', youtube: 'en-US', share: null })).toMatchObject({ language: 'en' });
  });
  test('without YouTube, the letters of the title', () => {
    expect(languageOf({ title: 'ध्यान', youtube: null, share: null })).toEqual({ language: 'hi', how: 'guess' });
  });
});
