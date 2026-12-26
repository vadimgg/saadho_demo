import { ENGLISH_SHARE, HINDI_LETTERS_LINES, englishInHindiLetters, hindiLettersLines } from './scriptShare.js';
import { lineWords } from './transcript.js';

/* What no one file can say about itself: whether its topics exist, whether another file has the
   same film, whether a transcript has its talk. Each returns the mistakes found, as a list of
   sentences that begin with the file, so that an editor gets all of them at once. */

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TAXONOMY = 'content/site/taxonomy.yaml';

/** The edit distance between two words. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** ' Did you mean "mind"?': the known keys nearest to a wrong one, or nothing. */
function didYouMean(wrong, known) {
  const reach = Math.max(2, Math.ceil(wrong.length / 3));
  const near = known
    .map((key) => ({ key, away: key.includes(wrong) || wrong.includes(key) ? 1 : distance(wrong, key) }))
    .filter(({ away }) => away <= reach)
    .sort((a, b) => a.away - b.away)
    .slice(0, 3);
  return near.length ? ` Did you mean ${near.map(({ key }) => `"${key}"`).join(' or ')}?` : '';
}

/** The taxonomy file, against itself. */
export function checkTaxonomy({ topics, tags }) {
  const problems = [];
  const said = (what) => problems.push(`${TAXONOMY}, ${what}`);
  const tagKeys = tags.map((t) => t.key);
  for (const [list, what] of [[topics, 'topic'], [tags, 'tag']]) {
    const seen = new Set();
    for (const { key } of list) {
      if (seen.has(key)) said(`two ${what}s have key: ${key}. A key is one ${what}'s`);
      seen.add(key);
    }
  }
  // Each has its own page, /talks/on/<key>
  for (const { key } of topics) if (tagKeys.includes(key)) said(`the topic and the tag "${key}" have the same key, and would have the same page, /talks/on/${key}. Give one of them another`);
  for (const topic of topics) {
    for (const tag of topic.tags) {
      if (!tagKeys.includes(tag)) said(`the topic "${topic.key}" lists the tag "${tag}", which is not under tags.${didYouMean(tag, tagKeys)}`);
    }
  }
  const filed = new Set(topics.flatMap((t) => t.tags));
  for (const tag of tagKeys) if (!filed.has(tag)) said(`the tag "${tag}" is under no topic. List it in the tags of one`);
  return problems;
}

/** The subjects the talks' page offers first (content/site/talks.yaml), against the taxonomy. */
export function checkFirst(first, { topics, tags }) {
  const keys = [...topics, ...tags].map((t) => t.key);
  return first.filter((key) => !keys.includes(key)).map((key) => `content/site/talks.yaml, first: "${key}" is no topic and no tag.${didYouMean(key, keys)} They are in ${TAXONOMY}`);
}

/**
 * The talks, against the taxonomy and each other.
 * talks:     [{ id (the file's name), data }]
 */
export function checkTalks({ talks, taxonomy }) {
  const problems = [];
  const topicKeys = taxonomy.topics.map((t) => t.key);
  const tagKeys = taxonomy.tags.map((t) => t.key);
  const films = new Map();
  for (const { id, data } of talks) {
    const said = (what) => problems.push(`content/talks/${id}.yaml, ${what}`);
    if (!SLUG.test(id) || id.length > 80) said('its name is its address: small letters, numbers and dashes, like "the-mask-has-become-your-identity"');

    if (films.has(data.youtube)) said(`has the film ${data.youtube}, and so has content/talks/${films.get(data.youtube)}.yaml. A film is one talk`);
    else films.set(data.youtube, id);

    for (const topic of data.topics) {
      if (topicKeys.includes(topic)) continue;
      const tagInstead = tagKeys.includes(topic) ? ` "${topic}" is a tag: it goes under tags.` : didYouMean(topic, topicKeys);
      said(`topics: "${topic}" is not a topic.${tagInstead} The topics are in ${TAXONOMY}`);
    }
    for (const tag of data.tags) {
      if (tagKeys.includes(tag)) continue;
      const topicInstead = topicKeys.includes(tag) ? ` "${tag}" is a topic: it goes under topics.` : didYouMean(tag, tagKeys);
      said(`tags: "${tag}" is not a tag.${topicInstead} The tags are in ${TAXONOMY}`);
    }
  }
  return problems;
}

/** "slug" or "slug.en" or "slug.hi": the talk a transcript's file belongs to, and a language it names, if it does. */
export function transcriptName(id) {
  const m = /^(.+)\.(en|hi)$/.exec(id);
  return m ? { talk: m[1], language: m[2] } : { talk: id, language: null };
}

const LANGUAGE_NAME = { hi: 'Hindi', en: 'English' };

/**
 * The transcripts, against the talks they belong to. A talk's own is <slug>.yaml, in the language
 * it is spoken in; one in the other language is <slug>.en.yaml or <slug>.hi.yaml.
 * transcripts: [{ id, data }];  talks: [{ id, data }]
 */
export function checkTranscripts({ transcripts, talks }) {
  const problems = [];
  const talkOf = new Map(talks.map(({ id, data }) => [id, data]));
  for (const { id, data } of transcripts) {
    const said = (what) => problems.push(`content/transcripts/${id}.yaml, ${what}`);
    const name = transcriptName(id);
    const talk = talkOf.get(name.talk);
    if (!talk) {
      said(`has no talk: there is no content/talks/${name.talk}.yaml. A transcript has the name of its talk.${didYouMean(name.talk, [...talkOf.keys()])}`);
      continue;
    }
    const language = name.language ?? talk.language;
    if (name.language === talk.language) {
      said(`is named for ${LANGUAGE_NAME[name.language]}, which is the language of the talk. The talk's own transcript is content/transcripts/${name.talk}.yaml, without ".${name.language}"`);
      continue;
    }
    if (data.language !== language) {
      said(`is in ${LANGUAGE_NAME[data.language]}, and its name says ${LANGUAGE_NAME[language]}. One of them has the wrong language`);
    }
    if (data.state === 'off') continue;
    const { share } = englishInHindiLetters(data.lines.map(lineWords).join(' '));
    if ((share !== null && share > ENGLISH_SHARE) || (data.language === 'en' && hindiLettersLines(data.lines.map(lineWords)) > HINDI_LETTERS_LINES)) {
      said('is English speech written in Hindi letters, which nobody can read as it stands. Make it state: off, or put English captions in its place');
    }
  }
  return problems;
}

/** Stops with every mistake found, one to a line. */
export function stopFor(problems) {
  if (problems.length) throw new Error(`${problems.length === 1 ? 'A mistake' : `${problems.length} mistakes`} in the talks' files:\n${problems.join('\n')}`);
}
