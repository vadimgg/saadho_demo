import { createPortal } from 'react-dom';
import { useHydrated } from '#lib/hooks.js';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';

/**
 * Every subject and its tags on a wide sheet across the page, in columns, as the head `leaf` opens them.
 * What it is given: src/sections/Talks/find/README.md, "Its parts".
 */
export function FiltersLeaf({ controllerRef, words, everything, saved, index, ways, choose, count }) {
  return useHydrated() && createPortal(<SubjectSheet wide topics={index} {...{ controllerRef, words, everything, saved, ways, choose, count }} />, document.body);
}
