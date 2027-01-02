import { useMemo } from 'react';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { laidOut } from '../../given/lineBreaks.js';
import { HOURS, MIST, MORNING } from '../ridge/pictures.js';
import { RidgePage } from '../ridge/RidgePage.jsx';
import { VibhutiSky } from './VibhutiSky.jsx';
import './ridge-vibhuti.css';

export const theme = 'dusk';

const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'] };
const SKY = <VibhutiSky />;

/**
 * The page of `ridge`, and under "What is Diksha?" the moon goes, as it does before Mahashivratri: full in its clouds, then less and less, then nothing; and where it stood, Shiva's
 * three lines of ash shine. The words are there all the while: all the Hindi, then all the English.
 */
export default function RidgeVibhuti({ words }) {
  const what = useMemo(() => laidOut(words).what, [words]);
  return <RidgePage words={words} paintings={PAINTINGS} what={<div className="ridge-vibhuti"><DkMoon words={what} scene={SKY} /></div>} />;
}
