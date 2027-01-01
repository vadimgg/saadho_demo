import { RidgePage } from '../ridge/RidgePage.jsx';
import { PAINTINGS } from './pictures.js';
import './ridge-abstract.css';

export const theme = 'dusk';

/** The page of `ridge` with almost nothing painted: three strokes of light by night, three of shade by day, and the mountain is the paper between them. */
export default function RidgeAbstract({ words }) {
  return (
    <div className="ridge-abstract">
      <RidgePage words={words} paintings={PAINTINGS} />
    </div>
  );
}
