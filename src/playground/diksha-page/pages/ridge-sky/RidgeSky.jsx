import { HOURS, MIST, MORNING } from '../ridge/pictures.js';
import { SkyPage } from './SkyPage.jsx';

export const theme = 'dusk';

/** Every painting of the page (night and the pillar are the parts' own); other mountains take their place here, as RidgePage's `paintings`. */
const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'] };

export default function RidgeSky({ words }) {
  return <SkyPage words={words} paintings={PAINTINGS} />;
}
