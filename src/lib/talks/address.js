import { LENGTHS } from './filters.js';
import { KINDS } from './places.js';
import { timeIn } from './times.js';

/*
  What is chosen on the talks page, as its address says it:

    /talks                     everything
    /talks/on/anger            a subject: a topic or a tag, by its key. A page of its own, built, so
                               that it can be shared, read without script and found by a search engine
    ?among=mind,emotions       any of these topics
    ?language=hi &length=short how the list is narrowed
    ?saved                     the reader's own list
    ?from=2021 (or 2021-03)    where the list begins: with the talks of that time, older ones after them
    ?q=anger                   what is searched for
    &in=said                   only where it is found there (places.js)

  Only these are read and written here. Whatever else the address holds (a study's ?card=, ?theme=)
  is left as it stands.
*/

const LANGUAGES = ['hi', 'en'];
const one = (params, key, of) => (of.includes(params.get(key)) ? params.get(key) : null);

/** Nothing chosen. */
export const NOTHING = { topic: null, tag: null, among: null, language: null, length: null, saved: false, from: null, q: null, place: null };

/** The topic a tag is met under: the one the reader came from, if it has the tag, else its first. */
export function topicOfTag(topics, tag, from) {
  const with_ = topics.filter((t) => t.tags.includes(tag));
  return (with_.find((t) => t.key === from) ?? with_[0])?.key ?? null;
}

/** A subject's key as a choice: { topic, tag }. */
export function subjectOf(topics, key, from) {
  if (!key) return { topic: null, tag: null };
  return topics.some((t) => t.key === key) ? { topic: key, tag: null } : { topic: topicOfTag(topics, key, from), tag: key };
}

/**
 * What an address chooses. What it doesn't know is left out.
 * location: { pathname, search };  base: the page's own address, "/talks"
 * topics:   the taxonomy's;  from: the topic the reader came from, for a tag filed under two
 */
export function readAddress({ pathname, search }, { base, topics }, from) {
  const params = new URLSearchParams(search);
  const [, key] = pathname.slice(base.length).match(/^\/on\/([a-z0-9-]+)/) ?? [];
  const known = topics.some((t) => t.key === key || t.tags.includes(key));
  const among = topics.map((t) => t.key).filter((topic) => params.get('among')?.split(',').includes(topic));
  return {
    ...subjectOf(topics, known ? key : null, from),
    among: !known && among.length ? among : null,
    language: one(params, 'language', LANGUAGES),
    length: one(params, 'length', Object.keys(LENGTHS)),
    saved: params.has('saved'),
    from: timeIn(params.get('from')),
    q: params.get('q'),
    place: params.get('q') ? one(params, 'in', KINDS) : null,
  };
}

/** The address of a choice, on the same page: `search` is the present one, whose other words are kept. */
export function addressOf({ topic, tag, among, language, length, saved, from, q, place }, base, search = '') {
  const params = new URLSearchParams(search);
  const put = (key, value) => (value === null || value === undefined || value === false ? params.delete(key) : params.set(key, value === true ? '' : value));
  put('among', topic || tag ? null : among?.join(','));
  put('language', language);
  put('length', length);
  put('saved', saved);
  put('from', from);
  put('q', q);
  put('in', q ? place : null);
  const said = params.toString().replace(/=(?=&|$)/g, '').replaceAll('%2C', ',');
  const subject = tag ?? topic;
  return `${base}${subject ? `/on/${subject}` : ''}${said && `?${said}`}`;
}
