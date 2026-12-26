import { useTalksContext } from '#components/talks/TalksContext.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './newer-talks.css';

/**
 * Over a list that begins further on: the newer talks, added above it, and the way back to the newest
 * of all. Nothing where it begins with those.
 */
export function NewerTalks({ newer, link }) {
  const { words } = useTalksContext();
  if (!newer) return null;
  return (
    <div className="newer-talks t-body-s">
      <button type="button" className="newer-talks__press" onClick={newer}>
        <PenIcon name="down" className="newer-talks__up" />
        {words.more.newer}
      </button>
      <a className="newer-talks__press" {...link(null)}>
        {words.more.toNewest}
      </a>
    </div>
  );
}
