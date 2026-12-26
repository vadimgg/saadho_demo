import { useEffect, useMemo, useState } from 'react';

/* What the page fetches once it is up, each once. If it can't be had (the connection dropped), it is
   asked for again the next time it is wanted. */
const kept = new Map();
export function fetched(address) {
  if (!kept.has(address)) {
    const asked = fetch(address).then((got) => {
      if (!got.ok) throw new Error(`${address}: ${got.status}`);
      return got.json();
    });
    kept.set(address, asked);
    asked.catch(() => kept.delete(address));
  }
  return kept.get(address);
}

/** Every talk, newest first (pages/talks/list.json.js), or null until it has come. */
export function useAllTalks() {
  const [talks, setTalks] = useState(null);
  useEffect(() => {
    let here = true;
    fetched('/talks/list.json').then((list) => here && setTalks(list), () => {});
    return () => {
      here = false;
    };
  }, []);
  return talks;
}

/**
 * The talks with their summaries and questions, by id. Those the page was built with have them; the rest
 * are fetched once a list needs one that hasn't come.
 * built: the talks the page was built with;  needed: those on show, if they are to have their texts
 */
export function useTexts(built, needed) {
  const [texts, setTexts] = useState(null);
  const own = useMemo(() => new Map(built.map((talk) => [talk.id, talk])), [built]);
  const lacks = Boolean(needed && !texts && needed.some(({ id }) => !own.has(id)));
  useEffect(() => {
    if (!lacks) return;
    let here = true;
    Promise.all([fetched('/talks/list.json'), fetched('/talks/texts.json')]).then(([talks, all]) => {
      const byId = new Map(all.map((text) => [text.id, text]));
      if (here) setTexts(new Map(talks.map((talk) => [talk.id, { ...talk, ...byId.get(talk.id) }])));
    }, () => {});
    return () => {
      here = false;
    };
  }, [lacks]);
  return texts ?? own;
}
