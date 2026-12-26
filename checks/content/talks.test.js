import { getCollection } from 'astro:content';
import { describe, expect, test } from 'vitest';
import { checkFirst } from '#lib/talks/check.js';
import { talksPage } from '#lib/talks/features.js';
import { readTalks } from './readTalks.js';

/* What an editor may get wrong in the talks' files: each stops the build, naming the file and
   saying what to do. */

const taxonomy = {
  topics: [
    { key: 'mind', name: 'Mind', tags: ['attention', 'thoughts'] },
    { key: 'emotions', name: 'Emotions', tags: ['anger'] },
    { key: 'suffering-loss', name: 'Suffering & Loss', tags: ['grief'] },
  ],
  tags: [
    { key: 'attention', name: 'Attention' },
    { key: 'thoughts', name: 'Thoughts', also: ['विचार', 'vichar'] },
    { key: 'anger', name: 'Anger' },
    { key: 'grief', name: 'Grief' },
  ],
};
const GOOD = {
  youtube: 'wcjvAjEM0LU',
  title: 'The Mask Has Become Your Identity',
  published: '2026-12-08',
  length: '12:12',
  language: 'en',
  topics: ['mind'],
  tags: ['attention'],
};
const talk = (changes) => ({ 'a-talk': { ...GOOD, ...changes } });
const first = (files) => readTalks({ taxonomy, ...files })[0];
const FILE = 'content/talks/a-talk.yaml, ';

const STOPS = {
  'a topic misspelt': [talk({ topics: ['mnd'] }), `${FILE}topics: "mnd" is not a topic. Did you mean "mind"?`],
  'a topic that is a tag': [talk({ topics: ['anger'] }), '"anger" is a tag: it goes under tags'],
  'a tag misspelt': [talk({ tags: ['thoghts'] }), `${FILE}tags: "thoghts" is not a tag. Did you mean "thoughts"?`],
  'a tag that is a topic': [talk({ tags: ['mind'] }), '"mind" is a topic: it goes under topics'],
  'a topic with no look-alike': [talk({ topics: ['zzzzzz'] }), 'is not a topic. The topics are in content/site/taxonomy.yaml'],
  'the same film twice': [{ ...talk({}), 'other-talk': GOOD }, `has the film wcjvAjEM0LU, and so has content/talks/a-talk.yaml`],
  'a film that is not an id': [talk({ youtube: 'https://youtu.be/x' }), 'youtube is the 11 letters after v='],
  'a date that is not one': [talk({ published: '2026-02-30' }), 'published is "2026-02-30", which is not a day'],
  'a date that is not written as one': [talk({ published: '8 Dec 2026' }), 'which is not a day. A day is written like "2026-12-08"'],
  'a date that lies ahead': [talk({ published: '2099-01-01' }), 'published is 2099-01-01, which is still to come'],
  'a length that is not one': [talk({ length: '12 minutes' }), 'length is "12 minutes", which is not a length'],
  'a length of nothing': [talk({ length: '0:00' }), 'which is not a length'],
  'seconds past the minute': [talk({ length: '12:75' }), 'which is not a length'],
  'three topics': [talk({ topics: ['mind', 'emotions', 'suffering-loss'] }), 'topics has 3, and a talk has at most 2'],
  'four tags': [talk({ tags: ['attention', 'thoughts', 'anger', 'grief'] }), 'tags has 4, and a talk has at most 3'],
  'no topic': [talk({ topics: [] }), 'topics has none'],
  'a topic named twice': [talk({ topics: ['mind', 'mind'] }), 'topics names one twice'],
  'an empty title': [talk({ title: '   ' }), 'title is empty. Every talk needs its title'],
  'a language not known': [talk({ language: 'fr' }), 'language is hi (Hindi) or en (English)'],
  'a field it does not know': [talk({ titel: 'x' }), `doesn't know "titel". A talk may have youtube, title`],
  'a still that is not one of three': [talk({ still: 4 }), "still is 1, 2 or 3"],
  'a name that is not an address': [{ 'A Talk': GOOD }, 'its name is its address'],
  'a transcript without its talk': [{ transcripts: { 'a-tlak': { state: 'raw', language: 'en', source: 'youtube-auto', fetched: '2026-12-01', lines: ['0:01 Hello'] } }, talks: talk({}) }, 'content/transcripts/a-tlak.yaml, has no talk: there is no content/talks/a-tlak.yaml. A transcript has the name of its talk. Did you mean "a-talk"?'],
  'a time that goes backwards': [transcriptOf(['0:01 One', '0:20 Two', '0:10 Three']), 'lines.2 line 3: "0:10 Three" is at a time before the line above it'],
  'a line without a time': [transcriptOf(['0:01 One', 'Two']), 'line 2: "Two" starts with no time'],
  'a transcript without lines': [transcriptOf([]), 'lines is empty. A transcript without words is state: off'],
  'a transcript in the wrong language': [transcriptOf(['0:01 One'], { language: 'hi' }), 'is in Hindi, and its name says English. One of them has the wrong language'],
  'a second-language transcript named for the talk\'s own language': [{ talks: talk({}), transcripts: { 'a-talk.en': { state: 'raw', language: 'en', source: 'uploaded', fetched: '2026-12-01', lines: ['0:01 One'] } } }, 'content/transcripts/a-talk.en.yaml, is named for English, which is the language of the talk. The talk\'s own transcript is content/transcripts/a-talk.yaml, without ".en"'],
  'a second-language transcript in the wrong language': [{ talks: talk({}), transcripts: { 'a-talk.hi': { state: 'raw', language: 'en', source: 'uploaded', fetched: '2026-12-01', lines: ['0:01 One'] } } }, 'content/transcripts/a-talk.hi.yaml, is in English, and its name says Hindi'],
};

function transcriptOf(lines, changes = {}) {
  return { talks: talk({}), transcripts: { 'a-talk': { state: 'raw', language: 'en', source: 'youtube-auto', fetched: '2026-12-01', lines, ...changes } } };
}
const filesOf = (given) => (given.talks || given.transcripts ? given : { talks: given });

describe('stops the build, saying where and what to do', () => {
  test('a subject offered first that is none', () => {
    expect(checkFirst(['mind', 'angr'], taxonomy)).toEqual(['content/site/talks.yaml, first: "angr" is no topic and no tag. Did you mean "anger"? They are in content/site/taxonomy.yaml']);
  });

  test('a feature that is neither on nor off', () => {
    const { issues } = talksPage.safeParse({ features: { said: 'yes' } }).error;
    expect(issues.find((i) => i.path.join('.') === 'features.said').message).toBe('is true or false: whether the page has "Search what is said in the talks"');
  });

  test('a topic and a tag with one key', () => {
    const both = { ...taxonomy, topics: [...taxonomy.topics, { key: 'anger', name: 'Anger', tags: ['anger'] }] };
    expect(readTalks({ taxonomy: both })[0]).toContain('the topic and the tag "anger" have the same key, and would have the same page, /talks/on/anger');
  });

  test.each(Object.entries(STOPS))('%s', (_, [files, says]) => {
    expect(first(filesOf(files))).toContain(says);
  });

  test('a mistake in the taxonomy', () => {
    const wrong = { ...taxonomy, topics: [{ key: 'mind', name: 'Mind', tags: ['attension'] }, ...taxonomy.topics.slice(1)] };
    expect(readTalks({ taxonomy: wrong })[0]).toBe('content/site/taxonomy.yaml, the topic "mind" lists the tag "attension", which is not under tags. Did you mean "attention"?');
  });
  test('every mistake at once', () => {
    const talks = { one: { ...GOOD, topics: ['mnd'] }, two: { ...GOOD, youtube: 'aaaaaaaaaaa', tags: ['thoghts'] } };
    expect(readTalks({ taxonomy, talks })).toHaveLength(2);
  });
});

describe('works', () => {
  test('a tag that is not under the talk\'s topics', () => {
    expect(readTalks({ taxonomy, talks: talk({ tags: ['grief'] }) })).toEqual([]);
  });
  test('a date written as a YAML reader may hand it over', () => {
    expect(readTalks({ taxonomy, talks: talk({ published: new Date('2026-12-08') }) })).toEqual([]);
  });
  test('a length over an hour', () => {
    expect(readTalks({ taxonomy, talks: talk({ length: '1:02:03' }) })).toEqual([]);
  });
  test('summary, questions, a subtitle and a still', () => {
    expect(readTalks({ taxonomy, talks: talk({ summary: 'S.', questions: ['One?'], subtitle: 'ASK #59', still: 2 }) })).toEqual([]);
  });
  test('a talk may have a second transcript, in the other language', () => {
    const second = { state: 'raw', language: 'hi', source: 'uploaded', fetched: '2026-12-01', lines: ['0:01 नमस्ते'] };
    const { talks, transcripts } = transcriptOf(['0:01 Hello']);
    expect(readTalks({ taxonomy, talks, transcripts: { ...transcripts, 'a-talk.hi': second } })).toEqual([]);
  });
  test('a transcript that is off needs no lines', () => {
    expect(readTalks({ taxonomy, ...transcriptOf([], { state: 'off', note: 'Nonsense' }) })).toEqual([]);
  });
});

describe('English speech in Hindi letters', () => {
  const english = Array.from({ length: 12 }, (_, i) => `0:${10 + i} द माइंड इज़ ऑफ दिस एंड दैट इट विद फॉर बट व्हाट है`);
  const hindi = Array.from({ length: 12 }, (_, i) => `0:${10 + i} यह मन है और वह हम सब के लिए नहीं है क्या`);
  test('is stopped', () => {
    expect(first({ ...transcriptOf(english, { language: 'hi' }), talks: talk({ language: 'hi' }) })).toContain('is English speech written in Hindi letters');
  });
  test('Hindi is let through', () => {
    expect(readTalks({ taxonomy, ...transcriptOf(hindi, { language: 'hi' }), talks: talk({ language: 'hi' }) })).toEqual([]);
  });
});

describe('the talks there are', () => {
  test('are whole', async () => {
    const [tax] = await getCollection('taxonomy');
    const files = (list) => Object.fromEntries(list.map((e) => [e.id, e.data]));
    expect(readTalks({ taxonomy: tax.data, talks: files(await getCollection('talks')), transcripts: files(await getCollection('transcripts')) })).toEqual([]);
  });
});
