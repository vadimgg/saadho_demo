import { describe, expect, it } from 'vitest';
import { NOTHING, addressOf, readAddress } from '#lib/talks/address.js';
import { countChoices, passes } from '#lib/talks/filters.js';

const topics = [
  { key: 'mind', tags: ['thought', 'desire'] },
  { key: 'emotions', tags: ['anger', 'desire'] },
  { key: 'karma', tags: ['action'] },
];
const read = (address, from) => {
  const { pathname, search } = new URL(address, 'https://example.org');
  return readAddress({ pathname, search }, { base: '/talks', topics }, from);
};
const write = (change, search) => addressOf({ ...NOTHING, ...change }, '/talks', search);

describe('what an address chooses', () => {
  it('is everything when it says nothing', () => expect(read('/talks')).toEqual(NOTHING));
  it('is a topic, or a tag with the topic it is met under', () => {
    expect(read('/talks/on/mind')).toMatchObject({ topic: 'mind', tag: null });
    expect(read('/talks/on/desire')).toMatchObject({ topic: 'mind', tag: 'desire' });
    expect(read('/talks/on/desire', 'emotions')).toMatchObject({ topic: 'emotions', tag: 'desire' });
    expect(read('/talks/on/desire', 'karma')).toMatchObject({ topic: 'mind' });
  });
  it('leaves out what it does not know', () => {
    expect(read('/talks/on/nowhere?language=fr&length=endless&among=nothing')).toEqual(NOTHING);
    expect(read('/talks?among=karma,nothing,mind')).toMatchObject({ among: ['mind', 'karma'] });
    expect(read('/talks?among=')).toEqual(NOTHING);
    // Several topics, not several tags
    expect(read('/talks?among=anger,mind')).toMatchObject({ among: ['mind'] });
  });
  it('is one subject before several', () => expect(read('/talks/on/anger?among=mind,karma')).toMatchObject({ tag: 'anger', among: null }));
  it('has the words searched for as they are', () => {
    expect(read('/talks?q=क्रोध')).toMatchObject({ q: 'क्रोध' });
    expect(read('/talks?q')).toMatchObject({ q: '' });
  });
});

describe('the address of a choice', () => {
  it('says it, and is read as the same', () => {
    const choices = [{}, { topic: 'mind' }, { topic: 'emotions', tag: 'anger', language: 'hi' }, { among: ['mind', 'karma'], length: 'short' }, { q: 'who am i & why?', saved: true }, { q: '' }];
    for (const choice of choices) expect(read(write(choice), choice.topic)).toEqual({ ...NOTHING, ...choice });
  });
  it('is plain to read', () => {
    expect(write({ among: ['mind', 'emotions'], language: 'hi' })).toBe('/talks?among=mind,emotions&language=hi');
    expect(write({ topic: 'emotions', tag: 'anger', saved: true })).toBe('/talks/on/anger?saved');
  });
  it('takes several topics off with one subject', () => expect(write({ topic: 'mind', among: ['mind', 'karma'] }, '?among=mind,karma')).toBe('/talks/on/mind'));
  it('leaves what is not its own, a study’s choices', () => {
    expect(write({ language: 'en' }, '?card=opens&language=hi&studies=0')).toBe('/talks?card=opens&language=en&studies=0');
    expect(write({}, '?q=anger&theme=valley&among=mind')).toBe('/talks?theme=valley');
  });
});

describe('several topics', () => {
  const talks = [
    { topics: ['mind', 'emotions'], tags: ['anger'], language: 'hi', seconds: 60 },
    { topics: ['mind'], tags: ['thought'], language: 'en', seconds: 900 },
    { topics: ['karma'], tags: ['action'], language: 'hi', seconds: 60 },
  ];
  const chosen = { among: ['mind', 'emotions'] };
  it('leave each talk on any of them, once', () => expect(talks.filter((talk) => passes(talk, chosen))).toEqual(talks.slice(0, 2)));
  it('go with a language', () => expect(talks.filter((talk) => passes(talk, { ...chosen, language: 'hi' }))).toEqual([talks[0]]));
  it('count the languages and lengths among them, and the topics as if one were chosen', () => {
    const counts = countChoices(talks, topics, [{ key: 'anger' }, { key: 'thought' }, { key: 'action' }], chosen);
    expect(counts).toMatchObject({ topics: { mind: 2, emotions: 1, karma: 1 }, languages: { hi: 1, en: 1 }, lengths: { short: 1, medium: 1, long: 0 } });
  });
});
