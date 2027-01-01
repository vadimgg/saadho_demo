import { RidgePage } from '../ridge/RidgePage.jsx';
import { PAINTINGS } from './pictures.js';
import './ridge-painted.css';

export const theme = 'dusk';

/** The page of `ridge`, its mountains, mist and skies painted in the footer's hand (paint/hours.py): opaque strokes, and bare paper between them. */
export default function RidgePainted({ words }) {
  return (
    <div className="ridge-painted">
      <RidgePage words={words} paintings={PAINTINGS} />
    </div>
  );
}
