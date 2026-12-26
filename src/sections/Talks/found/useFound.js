import { useEffect, useMemo, useState } from 'react';
import { makeSearch } from '#lib/talks/search.js';
import { fetched } from '../useTalksData.js';

/* The search (lib/talks/search.js), made once from what it needs, and what is said (said.js) */
let search = null;
let said = null;

async function wakeSearch(topics) {
  const [talks, tags] = await Promise.all([fetched('/talks/list.json'), fetched('/talks/subjects.json')]);
  search ??= makeSearch({ talks, topics, tags });
  return search;
}

async function wakeSaid() {
  const { makeSaid } = await import('#lib/talks/said.js');
  said ??= makeSaid((piece) => fetched(`/talks/said/${piece}.json`));
  return said;
}

/**
 * What the talks' titles, subjects, questions and summaries have of the words asked for.
 * Returns { state: 'waiting' | 'failed' | 'ready', find(q, chosen), textOf(id) }. It is ready with the
 * titles; the questions and summaries come after, and `find` changes with them.
 */
export function useSearch(q, topics) {
  const [{ state, texts }, set] = useState({ state: search ? 'ready' : 'waiting', texts: null });
  // What couldn't be fetched is asked for again with the next word
  useEffect(() => {
    let here = true;
    wakeSearch(topics).then(
      () => {
        if (!here) return;
        set((was) => (was.state === 'ready' ? was : { ...was, state: 'ready' }));
        fetched('/talks/texts.json').then((all) => {
          search.addText(all);
          if (here) set((was) => (was.texts ? was : { state: 'ready', texts: new Map(all.map((text) => [text.id, text])) }));
        }, () => {});
      },
      () => here && set({ state: 'failed', texts: null }),
    );
    return () => {
      here = false;
    };
  }, [topics, q]);
  return useMemo(() => ({ state, find: (words, chosen) => search.find(words, chosen), textOf: (id) => texts?.get(id) ?? {} }), [state, texts]);
}

/** How long the typing rests before what is said is looked through, in ms. */
const REST = 220;

/**
 * Where the words are said, in some of the talks.
 * on:    whether it is searched at all (the feature "said")
 * among: the talks to look in (a Set of ids), null until it is known;  count: how many to bring
 * Returns { done, count, talks }: `done` once it answers for these words. Until then it is what it was.
 */
export function useSaid(q, { on, among, count }) {
  const [found, setFound] = useState({ of: null, count: 0, talks: [] });
  const of = useMemo(() => ({ q, among, count }), [q, among, count]);
  useEffect(() => {
    if (!on || !of.among) return;
    let here = true;
    const rest = setTimeout(async () => {
      let got = { count: 0, talks: [] };
      try {
        got = await (await wakeSaid())(of.q, { count: of.count, among: of.among });
      } catch {
        // Without a connection the rest of what was found still stands
      }
      if (here) setFound({ of, ...got });
    }, REST);
    return () => {
      here = false;
      clearTimeout(rest);
    };
  }, [on, of]);
  return on ? { ...found, done: found.of === of } : { count: 0, talks: [], done: true };
}
