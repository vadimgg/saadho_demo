import { useEffect, useRef, useState } from 'react';
import { passes } from '#lib/talks/filters.js';
import { onlyIn, surer, together } from '#lib/talks/places.js';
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

/** The questions and summaries, in the search too: Map(id → { questions, summary }). */
let texts = null;
async function wakeTexts() {
  const all = await fetched('/talks/texts.json');
  if (!texts) {
    search.addText(all);
    texts = new Map(all.map((text) => [text.id, text]));
  }
}

async function searchSaid(words) {
  const { makeSaid } = await import('#lib/talks/said.js');
  said ??= makeSaid((piece) => fetched(`/talks/said/${piece}.json`));
  return said(words);
}

/** How many talks two answers have together. */
const countOf = ([found, heard]) => together(found.talks, heard.talks).counts.all;

/** How long the typing rests before an answer is looked for, in ms. */
const REST = 160;
/** How long an answer waits for what has to be fetched, in ms: longer, and it comes in two parts. */
const PATIENCE = 1500;
const SILENCE = { talks: [], isGuess: false };

/**
 * The answer to the words asked for, from all that is written of the talks and what is said in them.
 * It comes whole, so that nothing on the page moves twice; until it is there, the one before it stands.
 *
 * asked: the words;  talks, topics: all there are;  chosen: what the search stays in
 * kind:  only where it is found there (places.js), or null;  most: how many to bring
 * inFilms: whether what is said is searched (the feature "said")
 * Returns null until there is one, then { asked, failed } or
 *   { asked, kind, counts, list, total, subjects, near, beyond }
 * list: the first `most` as [{ id, places, text }], a place that is said with its { at, text, marks };
 * kind: the one asked for, unless nothing is found there;  beyond: how many more every talk would have.
 */
export function useFound(asked, { talks, topics, chosen, narrowed, kind, most, inFilms }) {
  const [answer, setAnswer] = useState(null);
  const last = useRef(null);
  useEffect(() => {
    if (!talks) return;
    let here = true;

    async function put(answered) {
      const [found, heard] = surer(search.find(asked, chosen), answered);
      const isIn = new Set(talks.filter((talk) => passes(talk, chosen)).map(({ id }) => id));
      const heardIn = heard.talks.filter(({ id }) => isIn.has(id));
      const all = together(found.talks, heardIn);
      const kindNow = all.counts[kind] ? kind : null;
      const only = onlyIn(all, heardIn, kindNow);
      const list = await Promise.all(
        only.slice(0, most).map(async ({ id, places }) => ({
          id,
          places: await Promise.all(places.map(async (place) => (place.kind === 'said' ? { ...place, ...(await heard.read(id)) } : place))),
          text: texts?.get(id) ?? {},
        })),
      );
      const beyond = narrowed ? countOf(surer(search.find(asked), answered)) - all.counts.all : 0;
      if (here) setAnswer({ asked, kind: kindNow, counts: all.counts, list, total: only.length, subjects: found.subjects, near: found.near, beyond });
      last.current = asked;
    }

    // Without a connection what is written still stands
    const putAll = (heard) => put(heard).catch(() => put(SILENCE));

    async function look() {
      try {
        await wakeSearch(topics);
      } catch {
        if (here) setAnswer({ asked, failed: true });
        return;
      }
      const both = Promise.all([inFilms ? searchSaid(asked).catch(() => SILENCE) : SILENCE, wakeTexts().catch(() => {})]);
      const inTime = await Promise.race([both, new Promise((late) => setTimeout(late, PATIENCE))]);
      if (!here) return;
      if (!inTime) await put(SILENCE);
      if (here) await putAll((await both)[0]);
    }
    const rest = setTimeout(look, last.current === asked ? 0 : REST);
    return () => {
      here = false;
      clearTimeout(rest);
    };
  }, [asked, talks, topics, chosen, narrowed, kind, most, inFilms]);
  return answer;
}
