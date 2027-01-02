import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { words } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** The pages there are, as a piece's versions. A page is given `{ words }`. */
export const PAGES = pageVersions(FILES, {
  order: ['ridge', 'ridge-painted', 'ridge-abstract', 'ridge-true', 'ridge-linga', 'ridge-crown', 'ridge-face', 'ridge-day', 'ridge-sky', 'ridge-voice', 'ridge-vibhuti', 'ridge-remains', 'ridge-ash', 'ridge-own', 'ridge-own-plays', 'ridge-own-scroll', 'ridge-own-page', 'dawn', 'gold', 'lamp', 'place', 'beside', 'bow', 'seen', 'thread', 'mark', 'line', 'moon', 'vow', 'home', 'hand'],
  given: () => ({ words }),
});
