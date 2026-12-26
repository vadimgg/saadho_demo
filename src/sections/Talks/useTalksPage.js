import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { placeIn, useKept } from '#components/talks/kept.js';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { isPlainClick } from '#lib/links.js';
import { NOTHING, addressOf, readAddress, subjectOf } from '#lib/talks/address.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { say } from '#lib/talks/tell.js';
import { partOf, startAt, timesOf } from '#lib/talks/times.js';
import { useReturn } from './useReturn.js';
import { fetched, useAllTalks, useTexts } from './useTalksData.js';

/* The page's address changes under it, by this hook or by the browser's Back */
const listeners = new Set();
const follow = (tell) => {
  listeners.add(tell);
  window.addEventListener('popstate', tell);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('popstate', tell);
  };
};
/** push: a step of its own, which Back undoes;  state: { topic, searching, more, newer, y }, kept with the step */
function write(address, push, state) {
  if (push) window.history.pushState(state, '', address);
  else window.history.replaceState({ ...window.history.state, ...state }, '', address);
  listeners.forEach((tell) => tell());
}

/** How long the typing rests before its words are in the address, in ms: Safari lets it change only so often. */
const REST = 400;

/** What draws what is found, fetched as the search is first touched. */
export const importFound = () => import('./found/Found.jsx');

/** How many talks are shown at first, and how many "Show more talks" adds. */
const STEP = 12;

/** A list as long as this is gone through by hand: longer ones offer their years to go to. */
const SHORT_LIST = 24;

/**
 * What is chosen on the talks page and what follows from it. The choice is the address (address.js),
 * so a link shows it and Back undoes it. The page is built with its first talks (`built`); the rest
 * are fetched as it wakes, and from then on everything is worked out here.
 *
 * Find:  the head's design, which may say that it has a place among the talks (keepsCell), and that the
 *        list has the page's whole width (wide)
 * Cards: the list's design, which may say how many are enough at a time (phoneStep), that it needs the
 *        texts (needsTexts), and that the newest stands as the others do (allAlike)
 * More:  the design of the way through it, which may say that it goes to a time (more/README.md)
 * Returns { head, list, found, context }: what the head is given (find/README.md), what the list is,
 * what the search is given (found/Found.jsx; null while nothing is searched for), and
 * what their pieces share (TalksContext).
 */
export function useTalksPage({ base, title, subject: builtOn, topics, tags, first, words, built }, { Find, Cards, More }) {
  const where = useSyncExternalStore(
    follow,
    () => window.location.pathname + window.location.search,
    () => `${base}${builtOn ? `/on/${builtOn}` : ''}`,
  );
  // How many "Show more talks" has added, and "Show newer talks": kept with the step, so coming back
  // finds them there
  const more = useSyncExternalStore(follow, () => window.history.state?.more ?? 0, () => 0);
  const newer = useSyncExternalStore(follow, () => window.history.state?.newer ?? 0, () => 0);
  useReturn();
  const written = useMemo(() => {
    const [pathname, search = ''] = where.split('?');
    // A tag may be filed under two topics: the one it was met under is kept with the step
    const from = typeof window === 'undefined' ? null : window.history.state?.topic;
    return readAddress({ pathname, search }, { base, topics }, from);
  }, [where, base, topics]);
  // Words typed and not yet in the address
  const [typed, setTyped] = useState(null);
  const choice = useMemo(() => (typed ? { ...written, ...typed } : written), [written, typed]);
  useEffect(() => {
    if (!typed) return;
    const rest = setTimeout(() => {
      write(addressOf({ ...written, ...typed }, base, window.location.search), false, { topic: written.topic });
      setTyped(null);
    }, REST);
    return () => clearTimeout(rest);
  }, [typed, written, base]);
  useEffect(() => {
    const back = () => setTyped(null);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const talks = useAllTalks();
  const names = useMemo(() => Object.fromEntries([...topics, ...tags].map(({ key, name }) => [key, name])), [topics, tags]);

  const kept = useKept();
  const { topic, tag, among, language, length, q, place } = choice;
  const saved = words.features.save && choice.saved;
  const only = useMemo(() => (saved ? new Set(kept.saved) : undefined), [saved, kept.saved]);
  const chosen = tag ?? topic;
  const within = useMemo(() => ({ topic, tag, among, only, language, length }), [topic, tag, among, only, language, length]);
  const counts = useMemo(() => (talks ? countChoices(talks, topics, tags, within) : built.counts), [talks, topics, tags, within, built]);
  const on = useMemo(() => talks?.filter((talk) => passes(talk, within)), [talks, within]);
  const everything = useMemo(() => (talks ? talks.filter((talk) => passes(talk, { language, length })).length : built.all), [talks, language, length, built]);

  const narrowed = Boolean(chosen || among || saved || language || length);
  const oneColumn = useMediaQuery('(max-width: 699px)');
  const step = (oneColumn && Cards.phoneStep) || STEP;
  const from = More.jumps ? choice.from : null;
  const at = on ? startAt(on, from) : 0;
  const total = on ? on.length : built.total;
  // One more where the newest takes a whole row, one fewer where the head has a place in it, so the rows
  // are whole
  const compact = useMediaQuery(NAV_COMPACT);
  const large = !narrowed && !oneColumn && !Cards.allAlike;
  const part = partOf(total, { at, step, lead: large ? 1 : Find.keepsCell && !compact ? -1 : 0, newer, older: more });
  const listed = (on ?? built.talks).slice(part.first, part.end);
  const times = useMemo(() => (More.jumps && on?.length > SHORT_LIST ? timesOf(on) : []), [More, on]);
  const texts = useTexts(built.talks, Cards.needsTexts && listed);

  useEffect(() => {
    const now = chosen ? say(words.titleOn, { subject: names[chosen] }) : title;
    const [, study = '', site = ''] = document.title.match(/^(Study: )?.*?( · [^·]*)$/) ?? [];
    document.title = `${study}${now}${site}`;
  }, [chosen, names, words, title]);

  /** Makes a choice. Another subject is a step that Back undoes, and starts at the top. */
  const choose = useCallback(
    (change) => {
      const moves = ['topic', 'tag', 'among', 'saved'].some((key) => key in change);
      const next = moves ? { ...NOTHING, language, length, ...change } : { ...choice, ...change };
      setTyped(null);
      write(addressOf(next, base, window.location.search), moves, { topic: next.topic, more: 0, newer: 0 });
      if (moves) window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [choice, base, language, length],
  );

  /** Begins the list at a time (times.js), a step that Back undoes; with none, at its newest. */
  const begin = useCallback(
    (time) => {
      const address = addressOf({ ...choice, from: time }, base, window.location.search);
      const goes = address !== window.location.pathname + window.location.search;
      if (goes) window.history.replaceState({ ...window.history.state, y: Math.round(window.scrollY) }, '');
      write(address, goes, { topic, more: 0, newer: 0 });
    },
    [choice, base, topic],
  );

  /** A choice as a true link: it opens in a new tab too, and works before the script does. */
  const link = useCallback(
    (change, isOn) => ({
      href: addressOf({ ...NOTHING, language, length, ...change }, base, where.split('?')[1]),
      'aria-current': isOn ? 'true' : undefined,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        choose(change);
      },
    }),
    [choose, base, where, language, length],
  );

  const subject = useCallback(
    (key, under = topic) => {
      const change = subjectOf(topics, key, under);
      const isOn = key === chosen;
      return { key, name: names[key], count: (change.tag ? counts.tags : counts.topics)[key], on: isOn, link: link(change, isOn) };
    },
    [topics, names, counts, chosen, topic, link],
  );
  // Where the staying bar has room for the way through the list (StayingBar)
  const [bar, setBar] = useState(null);
  const wide = Boolean(Find.wide);
  const context = useMemo(() => ({ words, features: words.features, subject, wide, bar, setBar }), [words, subject, wide, bar]);

  const way = (key, options, now) => {
    const all = Object.values(options).reduce((a, b) => a + b, 0);
    return {
      key,
      name: words.subjects[key],
      value: now,
      options: [
        { value: null, label: words.subjects.any, count: all },
        ...Object.entries(options).map(([value, count]) => ({ value, label: words.subjects[value], lang: value === 'hi' ? 'hi' : undefined, count })),
      ],
      said: now ? words.sentence[now] : null,
    };
  };
  const isAll = !chosen && !among && !saved;
  // The talk that was left part way, while nothing is chosen
  const left = words.features.resume && !narrowed && kept.at[kept.last] ? talks?.find(({ id }) => id === kept.last) : null;
  const { hi = 0, en = 0 } = counts.languages;
  const ways = [words.features.lang && way('language', { hi, en }, language), words.features.length && way('length', counts.lengths, length)].filter(Boolean);
  const offered = first.map((key) => subject(key)).filter(({ count }) => count);
  // What a search stays in, told: "Anger, English, Under 10"
  const told = [
    ...(saved ? [words.subjects.saved] : []),
    ...(chosen ? [chosen] : (among ?? [])).map((key) => names[key]),
    ...ways.filter(({ value }) => value).map(({ value, options }) => options.find((option) => option.value === value).label),
  ];
  const type = (q) => (q || window.matchMedia(NAV_COMPACT).matches ? setTyped({ q }) : close());
  // Opened as a step, it closes as Back would
  const close = () => (window.history.state?.searching ? window.history.back() : choose({ q: null }));

  return {
    context,
    head: {
      words,
      subject: chosen ? { ...subject(chosen), isTag: Boolean(tag) } : null,
      everything: { name: words.subjects.everything, count: everything, on: isAll, link: link({ topic: null, tag: null }, isAll) },
      saved: words.features.save && (kept.saved.length || saved) ? { name: words.subjects.saved, count: kept.saved.length, on: saved, link: link({ saved: true }, saved) } : null,
      among,
      topics: topics
        .filter((t) => counts.topics[t.key])
        .map((t) => ({ ...subject(t.key), open: t.key === topic, tags: t.tags.filter((key) => counts.tags[key]).map((key) => subject(key, t.key)) })),
      // With the topics and tags that have no talk just now, so nothing moves as the others are counted
      index: topics
        .filter((t) => built.counts.topics[t.key])
        .map((t) => ({ ...subject(t.key), open: t.key === topic, tags: t.tags.filter((key) => built.counts.tags[key]).map((key) => subject(key, t.key)) })),
      first: offered,
      ways,
      choose,
      count: total,
      goOn: left && { talk: left, from: placeIn(kept, left).from },
      search: {
        q,
        wake: () => {
          importFound().catch(() => {});
          ['/talks/subjects.json', '/talks/texts.json'].forEach((address) => fetched(address).catch(() => {}));
        },
        open: () => {
          write(addressOf({ ...choice, q: '' }, base, window.location.search), true, { topic, searching: true });
          window.scrollTo({ top: 0, behavior: 'instant' });
        },
        type,
        close,
      },
    },
    found: q === null ? null : {
      q,
      talks,
      chosen: within,
      within: told.join(', ') || null,
      topics,
      first: offered,
      kind: place,
      choose,
      type,
      everywhere: () => choose({ ...NOTHING, q, place }),
    },
    list: {
      talks: listed.map((talk) => texts.get(talk.id) ?? talk),
      total,
      narrowed,
      clear: () => choose({ topic: null, tag: null, language: null, length: null }),
      first: part.first,
      // It stands large where nothing is chosen, at the head of the whole list
      lead: !narrowed && !part.first,
      waiting: Boolean(from && !talks),
      showMore: part.end < total ? () => write(where, false, { more: more + step }) : null,
      showNewer: part.first ? () => write(where, false, { newer: newer + step }) : null,
      times: times.length > 1 ? times : [],
      began: at > 0 ? { at: at - part.first, time: from } : null,
      begin,
      addressAt: (time) => addressOf({ ...choice, from: time }, base, where.split('?')[1]),
    },
  };
}
