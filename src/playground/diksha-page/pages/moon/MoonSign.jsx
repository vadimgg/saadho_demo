import { PenIcon } from '#components/icons/PenIcon.jsx';
import { MOONS } from './pictures.js';
import './moon-sign.css';

const AT = [MOONS.gibbous, MOONS.half, MOONS.thin];

/** What stands before each confirmation in the window: a small picture of the night. The moon in it is dark, and has the light of its step once that is confirmed. */
export function MoonSign({ isConfirmed, index }) {
  return (
    <span className="moon-sign" data-on={isConfirmed || undefined}>
      <img src={MOONS.dark.src} alt="" />
      <img className="moon-sign__lit" src={AT[index].src} alt="" />
      <PenIcon name="tick" className="moon-sign__tick" />
    </span>
  );
}
