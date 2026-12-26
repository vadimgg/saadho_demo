import { useEffect, useState } from 'react';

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
