/* Searching the talks by their titles, tags, topics, questions and summaries, as someone types, in
   Hindi, in English, or in Hindi written with English letters. Nothing here knows of React or the page.

   Each word that is asked for is looked up once in the list of every word there is (match.js says how
   well they fit). Then every talk's words are read through, and a talk that has them all is found.
   What is said in the talks is another search: said.js. */

import { FIT, fitting, known } from './match.js';
import { countChoices, passes } from './filters.js';
import { slips } from './near.js';
import { isHindi, isSmall, wordsOf } from './words.js';

/** What kind of place it is (places.js). */
const KIND = { title: 'title', subtitle: 'title', tag: 'subject', topic: 'subject', question: 'question', summary: 'description' };
/** What finding a word there is worth: the title before the tag, and so on. */
const WORTH = { title: 100, subtitle: 90, tag: 68, topic: 60, question: 48, summary: 32 };
const isTold = (where) => where === 'question' || where === 'summary';
/** A talk that is also filed under what is asked for comes before one that only names it. */
const FILED = 4;
/** The words of the question side by side in the title: "who am i". */
const TOGETHER = 10;
/** A word that most talks have ("gurudev" in the summaries) tells nothing of any of them. */
const COMMON = 0.3;

export function makeSearch({ talks, topics, tags }) {
  const vocabulary = [], places = new Map();
  let looked = new Map(), common = new Set();

  const placeOf = (word) => {
    if (!places.has(word)) { places.set(word, vocabulary.length); vocabulary.push({ ...known(word), count: 0 }); }
    const place = places.get(word);
    vocabulary[place].count++;
    return place;
  };
  /** A text that can be searched: where it stands, which one there it is, and its words. */
  const text = (where, written, which) => ({ where, which, words: wordsOf(written).map(({ word, from, to }) => ({ at: placeOf(word), from, to })) });

  /** A subject: its name, and the other words that lead to it, as one text. */
  const subjectText = (where, key, names) => ({ ...text(where, names.join(' '), key), names });

  const filed = {
    tag: new Map(tags.map((t) => [t.key, subjectText('tag', t.key, [t.name, ...(t.also ?? [])])])),
    topic: new Map(topics.map((t) => [t.key, subjectText('topic', t.key, [t.name])])),
  };
  const newest = [...talks].sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : 0));
  const entries = newest.map((talk) => ({
    talk,
    texts: [
      text('title', talk.title),
      ...(talk.subtitle ? [text('subtitle', talk.subtitle)] : []),
      ...talk.tags.map((key) => filed.tag.get(key)),
      ...talk.topics.map((key) => filed.topic.get(key)),
    ].filter(Boolean),
  }));
  const entryOf = new Map(entries.map((entry) => [entry.talk.id, entry]));

  function addText(more) {
    for (const { id, questions = [], summary } of more) {
      const entry = entryOf.get(id);
      if (!entry || entry.told) continue;
      entry.told = true;
      entry.texts.push(...questions.map((question, i) => text('question', question, i)));
      if (summary) entry.texts.push(text('summary', summary));
    }
    looked = new Map();
    common = commonWords();
  }

  function commonWords() {
    const talksWith = new Map();
    for (const { texts } of entries) {
      const told = new Set(texts.filter(({ where }) => isTold(where)).flatMap(({ words }) => words.map(({ at }) => at)));
      for (const at of told) talksWith.set(at, (talksWith.get(at) ?? 0) + 1);
    }
    return new Set([...talksWith].filter(([, n]) => n > entries.length * COMMON && entries.length > 20).map(([at]) => at));
  }

  addText(talks.filter((talk) => talk.summary || talk.questions?.length));

  /**
   * How well each word there is fits one that is asked for: `fit[place]`, 0 for not at all; `any` when
   * some do; `everywhere` when it is a word most talks have. Kept, since only the last word changes
   * while someone types.
   */
  function lookUp(word) {
    if (!looked.has(word)) {
      let found = fitting(word, vocabulary);
      const isGuess = !found.size && !isSmall(word);
      if (isGuess) found = slips(word, vocabulary);
      looked.set(word, { word, isGuess, ...table(found), everywhere: [...found].some(([at, fit]) => fit >= FIT.sound - 0.05 && common.has(at)) });
    }
    return looked.get(word);
  }

  function table(found) {
    const fit = new Float32Array(vocabulary.length);
    for (const [at, how] of found) fit[at] = how;
    return { fit, any: fit.some(Boolean) };
  }

  /** What is asked: every word in order, and those that must be found. */
  function read(query) {
    const all = wordsOf(query).map(({ word }) => word).filter((word) => word.length > 1 || isHindi(word) || /\d|^i$/.test(word)).map(lookUp);
    const telling = all.filter(({ word, everywhere }) => !isSmall(word) && !everywhere);
    return { all, must: telling.length ? telling : all, tells: telling.length > 0 };
  }

  /** The best each word asked for does in one text, and where the words stand that it fits. */
  function readText({ where, words }, must) {
    const told = isTold(where);
    const each = must.map(() => 0), marks = [];
    let closest = { fit: 0 };
    for (const { at, from, to } of words) {
      if (told && common.has(at)) continue;
      let hit = false;
      for (let i = 0; i < must.length; i++) {
        const fit = must[i].fit[at];
        if (fit) { hit = true; each[i] = Math.max(each[i], fit * WORTH[where]); }
        if (fit > closest.fit) closest = { fit, from };
      }
      if (hit) marks.push([from, to]);
    }
    return { each, marks, closest, has: each.filter(Boolean).length };
  }

  /** Which of a subject's words was found: marks in its name, or another word that leads to it (`also`). */
  function nameFound({ names }, { marks, closest }) {
    let start = 0;
    for (const name of names) {
      const end = start + name.length, first = start;
      if (closest.from < end) {
        const inIt = marks.filter(([from]) => from >= first && from < end).map(([from, to]) => [from - first, to - first]);
        return name === names[0] ? { marks: inIt } : { marks: [], also: { text: name, marks: inIt } };
      }
      start = end + 1;
    }
    return { marks: [] };
  }

  /** "Death" isn't what every talk on "Karma, Dharma & Death" is about; "mind" is for those on "Mind". */
  const isAbout = ({ where, words }, { has, marks }) => has > 0 && (where !== 'topic' || marks.length === words.length);

  /** How many of the words asked for follow each other in the title as they do in the question: 0–1. */
  function together({ words }, all) {
    if (all.length < 2) return 0;
    let pairs = 0;
    for (let i = 1; i < all.length; i++) if (words.some(({ at }, j) => j && all[i].fit[at] && all[i - 1].fit[words[j - 1].at])) pairs++;
    return pairs / (all.length - 1);
  }

  /** Where a talk has most of what is asked for: the best of each kind, the strongest first. */
  function placesOf(read) {
    const most = Math.max(...read.map(([, { has }]) => has));
    const places = new Map();
    for (const [one, reading] of read) {
      const { where, which, names } = one, kind = KIND[where];
      if (reading.has < most || places.has(kind)) continue;
      places.set(kind, { kind, where, ...(which !== undefined && { which }), ...(names ? nameFound(one, reading) : { marks: reading.marks }) });
    }
    return [...places.values()];
  }

  /** [{ id, score, places: [{ kind, where, which, marks, also }] }]: `marks` in the text that `where` names. */
  function findIn(pool, { all, must }) {
    const found = [], readings = new Map();
    for (const { talk, texts } of pool) {
      const best = must.map(() => 0);
      const read = [];
      let isFiled = false;
      for (const one of texts) {
        // A tag's words are the same for every talk that carries it
        let reading = readings.get(one);
        if (!reading) { reading = readText(one, must); if (one.where === 'tag' || one.where === 'topic') readings.set(one, reading); }
        if (!isAbout(one, reading)) continue;
        reading.each.forEach((worth, i) => { best[i] = Math.max(best[i], worth); });
        if (one.where === 'tag') isFiled = true;
        read.push([one, reading]);
      }
      if (!read.length || best.includes(0)) continue;
      const score = best.reduce((a, b) => a + b) / best.length + (isFiled ? FILED : 0) + TOGETHER * together(texts[0], all);
      found.push({ id: talk.id, score: Math.round(score * 10) / 10, places: placesOf(read) });
    }
    // The pool is newest first, and stays so among equals
    return found.sort((a, b) => b.score - a.score);
  }

  /** The topics and tags that what is asked leads to, the likeliest first. */
  function subjects({ must }, chosen) {
    const { topics: inTopic, tags: withTag } = countChoices(talks, topics, tags, chosen);
    const led = (kind, texts, among) => [...texts].map(([key, one]) => {
      const { each, has } = readText(one, must);
      return { kind, key, count: among[key], has, worth: Math.max(...each) };
    });
    return [...led('tag', filed.tag, withTag), ...led('topic', filed.topic, inTopic)]
      .filter(({ has, count }) => has && count)
      .sort((a, b) => b.has - a.has || b.worth - a.worth || b.count - a.count)
      .map(({ kind, key, count }) => ({ kind, key, count }));
  }

  /** For each talk, whether one word is found in it. */
  const whereFound = ({ fit }) => entries.map(({ texts }) => texts.some(({ where, words }) => where !== 'topic' && words.some(({ at }) => fit[at] && !(common.has(at) && isTold(where)))));

  /** What to try when nothing is found: the words put right, or as many of them as lead somewhere. */
  function nearest({ must }) {
    const right = must.flatMap((asked) => {
      if (asked.any) return [asked];
      const [at] = [...slips(asked.word, vocabulary, Math.floor((asked.word.length - 1) / 3))].sort(([a], [b]) => vocabulary[b].count - vocabulary[a].count)[0] ?? [];
      return at === undefined ? [] : [{ word: vocabulary[at].word, ...table([[at, FIT.whole]]) }];
    });
    const inTalks = new Map(right.map((asked) => [asked, whereFound(asked)]));
    const leadsTo = (some) => entries.reduce((n, _, i) => n + (some.every((asked) => inTalks.get(asked)[i]) ? 1 : 0), 0);
    const named = (some) => [...filed.tag.values()].filter((tag) => readText(tag, some).has).length;
    // Words are left out one by one. Those that name a tag stay longest, then those of the fewest talks
    let left = right;
    while (left.length && !leadsTo(left)) {
      const fewer = left.map((_, i) => left.filter((__, j) => j !== i));
      left = fewer.map((some) => ({ some, named: named(some), talks: leadsTo(some) || Infinity })).sort((a, b) => b.named - a.named || a.talks - b.talks)[0].some;
    }
    return left.map(({ word }) => word).join(' ') || null;
  }

  return {
    find(query, chosen = {}) {
      const asked = read(query);
      if (!asked.must.length) return { subjects: [], talks: [], near: null, isGuess: false };
      const pool = entries.filter(({ talk }) => passes(talk, chosen)), found = findIn(pool, asked);
      const nothing = !found.length && asked.tells && (pool.length === entries.length || !findIn(entries, asked).length);
      return { subjects: subjects(asked, chosen), talks: found, near: nothing ? nearest(asked) : null, isGuess: asked.must.some((one) => one.isGuess) };
    },
    filter: (chosen = {}) => newest.filter((talk) => passes(talk, chosen)).map(({ id }) => id),
    counts: (chosen = {}) => countChoices(talks, topics, tags, chosen),
    addText,
  };
}
