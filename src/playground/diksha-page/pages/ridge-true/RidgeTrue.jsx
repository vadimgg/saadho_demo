import { RidgePage } from '../ridge/RidgePage.jsx';
import { PAINTINGS } from './pictures.js';

export const theme = 'dusk';

/** The page of `ridge`, its mountains in the shape of the real ones (paint/range.py), at the same four hours and by the same hand. */
export default function RidgeTrue({ words }) {
  return <RidgePage words={words} paintings={PAINTINGS} />;
}
