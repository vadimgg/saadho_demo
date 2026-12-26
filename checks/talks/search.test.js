import { describe, expect, it } from 'vitest';
import { LENGTHS } from '#lib/talks/filters.js';
import { makeSearch } from '#lib/talks/search.js';
import { talks, tags, titleOf, topics } from './fixture.js';
import { SEARCHES } from './searches.js';

const search = makeSearch({ talks, topics, tags });
const titles = (query, chosen) => search.find(query, chosen).talks.map(({ id }) => titleOf[id]);
const some = (list, piece) => list.some((title) => title.includes(piece));

describe('what people search for', () => {
  it.each(SEARCHES)('$q', ({ q, first, never = [], leads }) => {
    const found = titles(q);
    for (const piece of first) expect(some(found.slice(0, 3), piece), `"${piece}" is among the first three of: ${found.slice(0, 3).join(' / ')}`).toBe(true);
    for (const piece of never) expect(some(found, piece), `"${piece}" doesn't come`).toBe(false);
    if (leads) expect(search.find(q).subjects.map(({ key }) => key)).toContain(leads);
  });
});

/** A search among talks made up for one question. */
function among(...list) {
  const made = list.map((talk, i) => ({ id: `t${i}`, published: `2020-01-0${i + 1}`, seconds: 700, language: 'hi', topics: ['mind'], tags: ['attention'], ...(typeof talk === 'string' ? { title: talk } : talk) }));
  return makeSearch({ talks: made, topics, tags });
}
const order = (made, query) => made.find(query).talks.map(({ id }) => id);

describe('the order', () => {
  it('puts the title before the tag, the question and the summary', () => {
    const made = among({ title: 'One', summary: 'About sleep.' }, { title: 'Two', questions: ['Why no sleep?'] }, { title: 'Three', tags: ['sleep'] }, { title: 'Sleep well' });
    expect(order(made, 'sleep')).toEqual(['t3', 't2', 't1', 't0']);
  });

  it('puts the whole word before its sound, its beginning and a slip', () => {
    const made = among('Dhyanam', 'ध्यान', 'Dhyan');
    expect(order(made, 'dhyan')).toEqual(['t2', 't1', 't0']);
  });

  it('puts the newest first among equals', () => {
    expect(order(among('Silence', 'Silence again', 'More silence'), 'silence')).toEqual(['t2', 't1', 't0']);
  });

  it('takes "yoga" and "yog" for one', () => {
    expect(order(among('Yoga', 'The highest yog', 'Yogurt'), 'yog')).toEqual(['t1', 't0']);
    expect(order(among('Yoga', 'The highest yog', 'Yogurt'), 'yoga')).toEqual(['t0', 't1']);
  });

  it('asks for every word', () => {
    const made = among('Silence', 'Silence and mountains', { title: 'Mountains', summary: 'Of silence.' });
    expect(order(made, 'silence mountains')).toEqual(['t1', 't2']);
  });
});

describe('short words', () => {
  const made = among('मैं', 'माँ', 'मन', 'मान', 'सेवा', 'शिव', 'खाली', 'काली', 'Again', 'AI', 'Training', 'Sadhana', 'Mantra');
  it.each([['man', ['t2']], ['shiv', ['t5']], ['kali', ['t7']], ['ai', ['t9']], ['maa', ['t1']],
    // A word itself (it leads to Fear & Depression), and so not the beginning of "Sadhana"
    ['sad', []]])('%s', (query, ids) => {
    expect(order(made, query)).toEqual(ids);
  });
});

describe('what is given back', () => {
  it('marks the words in the string that is shown', () => {
    for (const query of ['anger', 'gussa', 'dhyan', 'full moon', 'ईश्वर', 'procrastination']) {
      for (const { id, places: [{ where, which, marks, also }] } of search.find(query).talks) {
        const talk = talks.find((t) => t.id === id);
        const shown = where === 'question' ? talk.questions[which] : talk[where];
        if (where === 'tag' || where === 'topic') {
          expect(where === 'tag' ? talk.tags : talk.topics).toContain(which);
          expect(marks.length + (also?.marks.length ?? 0), 'the word that led to it is told').toBeGreaterThan(0);
        }
        else {
          expect(marks.length).toBeGreaterThan(0);
          for (const [from, to] of marks) expect(shown.slice(from, to)).toMatch(/^[\p{L}\p{M}\p{N}'’\u200b-\u200d]+$/u);
        }
      }
    }
    const title = 'आप ग़ुस्सा क्यों रहते हो?', [[from, to]] = among(title).find('gussa').talks[0].places[0].marks;
    expect(title.slice(from, to)).toBe('ग़ुस्सा');
  });

  it('suggests something that is there, and only when nothing is found', () => {
    expect(search.find('anger').near).toBe(null);
    for (const query of ['meditation for beginners', 'moh maya', 'मन की शांति', 'procrastinattionn']) {
      const { talks: found, near } = search.find(query);
      expect(found).toEqual([]);
      expect(search.find(near).talks.length, `${query} → ${near}`).toBeGreaterThan(0);
    }
    expect(search.find('moh maya').near).toBe('moh');
    expect(search.find('zzzzqqq').near).toBe(null);
    // Nothing in this tag, but elsewhere: that is for the page to say
    expect(search.find('naukri', { tag: 'sleep' })).toMatchObject({ talks: [], near: null });
  });

  it('gives nothing for nothing', () => {
    for (const query of ['', '  ', '?!', 'g']) expect(search.find(query)).toMatchObject({ subjects: [], talks: [], near: null });
  });

  it('finds as someone types', () => {
    for (const typed of ['medi', 'medit', 'meditatio', 'meditation']) expect(search.find(typed).subjects[0]?.key, typed).toBe('meditation');
    for (const typed of ['krod', 'krodh', 'क्रो', 'क्रोध']) expect(search.find(typed).subjects[0]?.key, typed).toBe('anger');
  });

  it('takes summaries and questions when they come', () => {
    const later = makeSearch({ talks: talks.map(({ summary, questions, ...talk }) => talk), topics, tags });
    expect(later.find('criticism').talks).toEqual([]);
    later.addText(talks);
    later.addText(talks);
    expect(later.find('criticism').talks).toEqual(search.find('criticism').talks);
  });
});

describe('the choices', () => {
  const chosen = [{}, { topic: 'mind' }, { tag: 'anger' }, { tag: 'anger', topic: 'mind' }, { language: 'hi' }, { language: 'en', length: 'long' }, { topic: 'suffering-loss', language: 'hi', length: 'short' }];

  it('counts what each choice would show', () => {
    for (const now of chosen) {
      const counts = search.counts(now);
      for (const [key, n] of Object.entries(counts.topics)) expect(search.filter({ ...now, tag: undefined, topic: key }).length).toBe(n);
      for (const [key, n] of Object.entries(counts.tags)) expect(search.filter({ ...now, tag: key }).length).toBe(n);
      for (const [key, n] of Object.entries(counts.languages)) expect(search.filter({ ...now, language: key }).length).toBe(n);
      for (const [key, n] of Object.entries(counts.lengths)) expect(search.filter({ ...now, length: key }).length).toBe(n);
    }
  });

  it('puts every talk in one length', () => {
    for (const seconds of [0, 599, 600, 1800, 1801, 9000]) expect(Object.values(LENGTHS).filter((fits) => fits(seconds)).length).toBe(1);
  });

  it('lists the newest first, and all without a choice', () => {
    const all = search.filter();
    expect(all.length).toBe(talks.length);
    const dates = all.map((id) => talks.find((t) => t.id === id).published);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('searches within the choices', () => {
    const inHindi = search.find('anger', { language: 'hi' });
    expect(inHindi.talks.length).toBeGreaterThan(0);
    for (const { id } of inHindi.talks) expect(talks.find((t) => t.id === id).language).toBe('hi');
    for (const { kind, key, count } of inHindi.subjects) expect(search.filter({ [kind]: key, language: 'hi' }).length).toBe(count);
  });
});
