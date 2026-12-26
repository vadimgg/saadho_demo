import { useState } from 'react';
import { useHydrated } from '#lib/hooks.js';

/**
 * The batch in the viewer's own language, when one is (a batch's `lang`, matched against the
 * browser's first language: 'hi-IN' finds 'hi'). A nicety until the site knows the viewer's
 * language from their account.
 */
function inViewersLanguage(batches) {
  const lang = (navigator.language ?? '').toLowerCase();
  return batches.find((b) => b.lang && (lang === b.lang || lang.startsWith(`${b.lang}-`)))?.id;
}

/**
 * Which of a schedule's batches is on show, and how to choose another: the viewer's choice; until
 * they make one, the batch in their language, or the first.
 * Returns [batch, choose(id)].
 */
export function useBatch(batches) {
  const [chosen, choose] = useState(null);
  const hydrated = useHydrated();
  const id = chosen ?? (hydrated ? inViewersLanguage(batches) : undefined);
  return [batches.find((b) => b.id === id) ?? batches[0], choose];
}
