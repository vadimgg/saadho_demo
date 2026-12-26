import { createPortal } from 'react-dom';
import { useHydrated } from '#lib/hooks.js';
import { SubjectSheet } from './SubjectSheet.jsx';

/**
 * Every subject, with the language and the length at its foot, on the sheet that unfolds from what was pressed.
 * What it is given: README.md, "Its parts".
 */
export function FiltersSheet({ controllerRef, words, everything, saved, topics, ways, choose, count }) {
  return useHydrated() && createPortal(<SubjectSheet {...{ controllerRef, words, everything, saved, topics, ways, choose, count }} />, document.body);
}
