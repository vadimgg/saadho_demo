import { RidgePage } from '../ridge/RidgePage.jsx';
import { PAINTINGS } from './pictures.js';

export const theme = 'dusk';

/** The page of `ridge`, given the paintings of this folder. */
export default function RidgeAbstract({ words }) {
  return <RidgePage words={words} paintings={PAINTINGS} />;
}
