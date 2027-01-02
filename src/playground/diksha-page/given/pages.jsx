import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { words } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** The pages there are, as a piece's versions. A page is given `{ words }`. */
export const PAGES = pageVersions(FILES, {
  order: ['ridge', 'ridge-painted', 'ridge-abstract', 'ridge-linga', 'ridge-crown', 'ridge-face', 'ridge-remains', 'ridge-day', 'ridge-sky', 'ridge-voice', 'dawn', 'gold', 'lamp', 'place', 'beside', 'bow', 'seen', 'thread', 'mark', 'line', 'moon', 'vow', 'home', 'hand'],
  given: () => ({ words }),
});
