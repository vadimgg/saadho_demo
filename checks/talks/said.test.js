import { describe, expect, it } from 'vitest';
import { inOrder, talksForPage, textForSearch, transcriptsInOrder } from '#lib/talks/load.js';
import { makeSaid } from '#lib/talks/said.js';
import { LINES_IN_PIECE, saidPieces } from '#lib/talks/saidPieces.js';
import { readLine } from '#lib/talks/transcript.js';

/** A search over transcripts made up here, and the pieces it fetched. */
function saying(transcripts) {
  const pieces = saidPieces(Object.entries(transcripts).map(([id, lines]) => (Array.isArray(lines) ? { id, state: 'raw', lines } : { id, ...lines })));
  const fetched = [];
  // As a browser gets them: written down and read again
  const search = makeSaid(async (name) => { fetched.push(name); return JSON.parse(JSON.stringify(pieces.get(name))); });
  /** The best few as the page asks for them: { count, talks: [{ id, more, at, text, marks }] }. */
  const said = async (query, { count = 5 } = {}) => {
    const { talks, read } = await search(query);
    return { count: talks.length, talks: await Promise.all(talks.slice(0, count).map(async (hit) => ({ ...hit, ...(await read(hit.id)) }))) };
  };
  return { said, fetched, pieces };
}

const { said } = saying({
  anger: ['0:03 नमस्कार, आज की बात', '0:15 ग़ुस्सा आता है तो ग़ुस्सा देखो', '0:30 और गुस्से के बाद शांति', '1:02:12 Anger burns its holder first'],
  mind: ['0:00 मन को देखो, मैं नहीं कहता', '0:14 the mind is like a monkey', '0:29 the monkey jumps', '0:44 and love is still'],
  child: ['0:00 माँ और सेवा', '0:20 यह एनर्जी है, लव है'],
  hidden: { state: 'off', lines: ['0:00 ग़ुस्सा'] },
});
const ids = async (query, more) => (await said(query, more)).talks.map(({ id }) => id);

describe('what is said', () => {
  it('gives a talk once, with its best line, its time and how many more', async () => {
    const { count, talks: [found, ...others] } = await said('gussa');
    expect(count).toBe(1 + others.length);
    expect(others).toEqual([]);
    expect(found).toMatchObject({ id: 'anger', at: 15, text: 'ग़ुस्सा आता है तो ग़ुस्सा देखो', more: 1 });
    expect(found.marks.map(([from, to]) => found.text.slice(from, to))).toEqual(['ग़ुस्सा', 'ग़ुस्सा']);
  });

  it('leaves out the transcripts that are off', async () => {
    expect(await ids('ग़ुस्सा')).toEqual(['anger']);
  });

  it('has the same bridge as the other search, and is as strict', async () => {
    expect(await ids('energy')).toEqual(['child']);
    expect(await ids('love')).toEqual(['mind', 'child']);
    expect(await ids('man')).toEqual(['mind']);
    expect(await ids('shiv')).toEqual([]);
  });

  it('wants every word, close together', async () => {
    expect((await said('monkey mind')).talks).toMatchObject([{ id: 'mind', at: 14, text: 'the mind is like a monkey' }]);
    expect((await said('monkey love')).talks).toMatchObject([{ id: 'mind', at: 29, text: 'the monkey jumps and love is still' }]);
    expect(await ids('mind love')).toEqual([]);
    expect(await ids('monkey anger')).toEqual([]);
  });

  it('knows the hours', async () => {
    expect((await said('burns')).talks).toMatchObject([{ at: 3732 }]);
    expect(readLine('1:02:12 what is said')).toEqual([3732, 'what is said']);
    expect(readLine('what is said')).toBeNull();
    expect(() => saidPieces([{ id: 'x', state: 'raw', lines: ['what is said'] }])).toThrow(/begins with its time/);
  });

  it('gives nothing for small words, or for nothing', async () => {
    for (const query of ['', 'the', 'और', 'a']) expect(await said(query)).toEqual({ count: 0, talks: [] });
  });

  it('puts the word as it was typed before one that only sounds like it, however often that is said', async () => {
    const { said: search } = saying({
      heard: ['0:03 नारद मनी मनी', '0:20 मनी की बात', '0:40 मनी'],
      often: ['0:03 money, only money', '0:30 all this money', '0:50 money'],
      written: ['0:00 He asked', '0:15 for more money', '0:30 and went', '0:45 away'],
    });
    expect((await search('money')).talks.map(({ id }) => id)).toEqual(['often', 'written', 'heard']);
    expect((await search('मनी')).talks.map(({ id }) => id)).toEqual(['heard', 'often', 'written']);
    const { said: both } = saying({ one: ['0:00 मनी और मनी, यह मनी', '0:15 it is about money'] });
    expect((await both('money')).talks).toMatchObject([{ at: 15, text: 'it is about money', more: 1 }]);
  });
});

describe('the pieces', () => {
  const long = Array.from({ length: 200 }, (_, i) => `${i}:00 ${i % 2 ? 'मन की बात' : 'और'} word${i} ${i}`);
  const many = Object.fromEntries(Array.from({ length: 60 }, (_, t) => [`talk-${t}`, long.map((line, i) => `${line} ${'bdgjklmnprstv'[(i + t) % 13]}a${'bdgjklmnprstv'[(i * t) % 13]}i${'kmt'[i % 3]}a${t}`)]));

  it('fetches one piece for a word, and one for each talk that is shown', async () => {
    const { said: search, fetched, pieces } = saying(many);
    expect([...pieces.keys()].filter((name) => name.includes('-w')).length).toBeGreaterThan(5);
    const found = await search('man', { count: 3 });
    expect(found.count, 'how many talks there are of it').toBe(60);
    expect(found.talks.map(({ more }) => more)).toEqual([99, 99, 99]);
    expect(fetched.filter((name) => name.includes('-w')).length).toBe(1);
    expect(fetched.length).toBe(1 + 1 + 3);
    await search('मन', { count: 3 });
    expect(fetched.length, 'nothing is fetched twice').toBe(5);
  });

  it('finds every word that is said, whichever piece it is in', async () => {
    const { said: search } = saying({ one: long });
    for (const i of [0, LINES_IN_PIECE - 1, LINES_IN_PIECE, 199]) expect(await search(`word${i}`)).toMatchObject({ count: 1, talks: [{ at: i * 60 }] });
  });

  it('tries again after a piece could not be fetched', async () => {
    const { pieces } = saying({ one: long });
    let broken = true;
    const search = makeSaid(async (name) => { if (broken) throw new Error('offline'); return pieces.get(name); });
    await expect(search('मन')).rejects.toThrow('offline');
    broken = false;
    expect((await search('मन')).talks.length).toBe(1);
  });
});

describe('what is loaded when', () => {
  const talk = (id, published, more) => ({ id, data: { youtube: 'x'.repeat(11), title: id, published, length: '1:02:12', language: 'hi', topics: ['mind'], tags: ['ego'], ...more } });
  const entries = [talk('old', '2020-01-02'), talk('new', new Date('2026-12-08'), { summary: 'S', questions: ['Q?'] }), talk('draft', '2026-01-01', { draft: true })];

  it('puts the newest first and leaves out drafts', () => {
    expect(inOrder(entries).map(({ id }) => id)).toEqual(['new', 'old']);
    expect(talksForPage(entries)[0]).toEqual({ id: 'new', youtube: 'x'.repeat(11), title: 'new', published: '2026-12-08', seconds: 3732, language: 'hi', topics: ['mind'], tags: ['ego'] });
  });

  it('sends the summaries and questions apart', () => {
    expect(textForSearch(entries)).toEqual([{ id: 'new', summary: 'S', questions: ['Q?'] }]);
  });

  it('takes only the transcripts of talks people may see', () => {
    const transcripts = ['old', 'draft', 'new', 'gone'].map((id) => ({ id, data: { state: 'raw', lines: ['0:00 a'] } }));
    expect(transcriptsInOrder(entries, transcripts).map(({ id }) => id)).toEqual(['new', 'old']);
  });
});
