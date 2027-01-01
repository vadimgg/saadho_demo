import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { words } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** The pages there are, as a piece's versions. A page is given `{ words }`. */
export const PAGES = pageVersions(FILES, {
  order: ['line', 'moon', 'vow', 'home', 'hand', 'beside', 'place', 'thread', 'mark', 'seen', 'bow'],
  given: () => ({ words }),
});
