import { useDeferredValue, useEffect, useMemo, useState } from 'react';

/**
 * Finding a word in the lines of one talk. The search itself is fetched when it is first asked for.
 * query: what is asked for, null while nobody is finding;  from: the line to begin at
 * Returns null while there is nothing to tell, else
 *   { count, at, found: Map(line → its marks), looked: { line, n } | undefined, next(step) }
 */
export function useFindIn(lines, query, from = 0) {
  const isFinding = query !== null;
  const asked = useDeferredValue(query)?.trim();
  const [made, setMade] = useState(null);
  useEffect(() => {
    if (!isFinding || !lines) return;
    let isOver = false;
    // Without a connection there is no answer; the next time it is opened may have one
    import('#lib/talks/findIn.js').then(({ findIn }) => isOver || setMade({ lines, find: findIn(lines) }), () => {});
    return () => {
      isOver = true;
    };
  }, [isFinding, lines]);

  const answer = useMemo(() => {
    if (!asked || made?.lines !== lines) return null;
    const inLines = made.find(asked);
    const places = inLines.flatMap(({ line, marks }) => marks.map((_, n) => ({ line, n })));
    const first = places.findIndex(({ line }) => line >= from);
    return { asked, places, first: Math.max(0, first), found: new Map(inLines.map(({ line, marks }) => [line, marks])) };
  }, [made, lines, asked, from]);

  // Which one is looked at, for this answer: another word begins again
  const [step, setStep] = useState({ answer: null, at: 0 });
  if (!answer) return null;
  const at = step.answer === answer ? step.at : answer.first;
  const { places, found } = answer;
  return {
    count: places.length,
    at,
    found,
    looked: places[at],
    next: (by = 1) => places.length && setStep({ answer, at: (at + by + places.length) % places.length }),
  };
}
