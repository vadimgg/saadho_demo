import { describe, expect, it } from 'vitest';
import { addressOf, readAddress } from '#lib/talks/address.js';
import { onlyIn, surer, together } from '#lib/talks/places.js';
import { makeSearch } from '#lib/talks/search.js';
import { talks, tags, topics } from './fixture.js';

const talk = (id, more) => ({ id, title: id, published: `2020-01-${id.length + 10}`, seconds: 700, language: 'en', topics: ['mind'], tags: ['attention'], ...more });
const made = makeSearch({
  topics,
  tags,
  talks: [
    talk('Devotion and money', { tags: ['bhakti'], summary: 'About devotion.', questions: ['What is devotion?', 'And devotion again?'] }),
    talk('Two stories', { tags: ['bhakti'] }),
    talk('Work', { summary: 'He speaks of devotion.' }),
    talk('Asking', { questions: ['Is it so?', 'Is devotion enough?'] }),
  ],
});
const SAID = [{ id: 'Only said', more: 2 }, { id: 'Two stories', more: 0 }];
const found = together(made.find('devotion').talks, SAID);
const kinds = ({ places }) => places.map(({ kind }) => kind);

describe('where a talk was found', () => {
  it('gives a talk once, with each kind of place once, the strongest first', () => {
    expect(found.all.map((one) => [one.id, kinds(one)])).toEqual([
      ['Devotion and money', ['title', 'subject', 'question', 'description']],
      ['Two stories', ['subject', 'said']],
      ['Asking', ['question']],
      ['Work', ['description']],
      ['Only said', ['said']],
    ]);
  });

  it('counts the talks with each', () => {
    expect(found.counts).toEqual({ all: 5, title: 1, subject: 2, description: 2, question: 2, said: 2 });
  });

  it('shows only one kind, which then leads, and the best said first', () => {
    expect(onlyIn(found, SAID, 'said').map((one) => [one.id, kinds(one)])).toEqual([['Only said', ['said']], ['Two stories', ['said', 'subject']]]);
    expect(onlyIn(found, SAID, 'description').map((one) => [one.id, kinds(one)[0]])).toEqual([['Devotion and money', 'description'], ['Work', 'description']]);
    expect(onlyIn(found, SAID, null)).toBe(found.all);
    for (const kind of ['title', 'subject', 'description', 'question', 'said']) expect(onlyIn(found, SAID, kind).length).toBe(found.counts[kind]);
  });

  it('tells which question it is', () => {
    expect(found.all.find(({ id }) => id === 'Asking').places[0]).toMatchObject({ where: 'question', which: 1, marks: [[3, 11]] });
  });
});

describe('a guess', () => {
  const guess = { talks: [{ id: 'came' }], subjects: [], near: null, isGuess: true };
  const sure = { talks: [{ id: 'camel' }], isGuess: false };
  it('gives way to the word itself, on either side, and stands when there is nothing better', () => {
    expect(surer(guess, sure).map(({ talks: [one] }) => one?.id)).toEqual([undefined, 'camel']);
    expect(surer(sure, guess).map(({ talks: [one] }) => one?.id)).toEqual(['camel', undefined]);
    expect(surer(guess, { talks: [], isGuess: false })[0]).toBe(guess);
    expect(surer(guess, guess)[1]).toBe(guess);
    expect(made.find('devotoin').isGuess).toBe(true);
    expect(made.find('devotion').isGuess).toBe(false);
  });
});

describe('the subject’s word that was found', () => {
  const real = makeSearch({ talks, topics, tags });
  const word = (query, key) => {
    const { which, marks, also } = real.find(query).talks.flatMap(({ places }) => places).find((place) => place.where === 'tag' && place.which === key);
    const [text, at] = also ? [also.text, also.marks] : [tags.find((t) => t.key === which).name, marks];
    return [Boolean(also), at.map(([from, to]) => text.slice(from, to)).join(' ')];
  };
  it.each([
    ['devotion', 'bhakti', true, 'devotion'],
    ['bhakti', 'bhakti', false, 'Bhakti'],
    ['anger', 'anger', false, 'Anger'],
    ['gussa', 'anger', true, 'gussa'],
    ['ग़ुस्सा', 'anger', true, 'गुस्सा'],
    ['क्रोध', 'anger', true, 'क्रोध'],
  ])('%s → %s', (query, key, isOther, said) => {
    expect(word(query, key)).toEqual([isOther, said]);
  });
});

describe('the kind in the address', () => {
  const read = (search) => readAddress({ pathname: '/talks', search }, { base: '/talks', topics });
  it('is kept with the words, and gone without them', () => {
    expect(read('?q=anger&in=said').place).toBe('said');
    expect(read('?q=anger&in=sky').place).toBe(null);
    expect(read('?in=said').place).toBe(null);
    expect(addressOf(read('?q=anger&in=said'), '/talks')).toBe('/talks?q=anger&in=said');
    expect(addressOf({ ...read('?q=anger&in=said'), q: null }, '/talks', '?q=anger&in=said&card=opens')).toBe('/talks?card=opens');
  });
});
