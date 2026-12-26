import { useCallback, useState } from 'react';

// The batch each schedule (by its section id) was left on, for the rest of the visit: it holds
// when the schedule is drawn anew (a laptop's window narrowed back to tabs, another design of it)
const chosen = new Map();

/**
 * Prototype: the batch in the viewer's own language, when one is (a batch's `lang`, matched
 * against the browser's first language: 'hi-IN' finds 'hi'); else the first. A nicety until
 * the site knows the viewer's language from their account.
 */
function inViewersLanguage(batches) {
  const lang = (navigator.language ?? '').toLowerCase();
  return batches.find((b) => b.lang && (lang === b.lang || lang.startsWith(`${b.lang}-`)))?.id;
}

/**
 * Which of a schedule's batches is on show, and how to choose another: the viewer's choice,
 * remembered for the visit; at first, the batch in their language, or the first.
 * Returns [batch, choose(id)].
 */
export function useBatch(sectionId, batches) {
  const [id, setId] = useState(() => chosen.get(sectionId) ?? inViewersLanguage(batches));
  const choose = useCallback(
    (next) => {
      chosen.set(sectionId, next);
      setId(next);
    },
    [sectionId],
  );
  return [batches.find((b) => b.id === id) ?? batches[0], choose];
}
