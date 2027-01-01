import { RidgePage } from './RidgePage.jsx';
import { HOURS, MIST, MORNING } from './pictures.js';

export const theme = 'dusk';

/** The same mountains, with their own paintings (night and the pillar are the parts'). */
const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'] };

export default function Ridge({ words }) {
  return <RidgePage words={words} paintings={PAINTINGS} />;
}
