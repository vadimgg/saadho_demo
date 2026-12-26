import { PenIcon } from '#components/icons/PenIcon.jsx';
import './every-word.css';

/** "Every subject", the quiet word that opens them all. onClick: the press, given its event (openAll) */
export function EveryWord({ words, onClick }) {
  return (
    <button type="button" className="every-word t-body-s" aria-haspopup="dialog" onClick={onClick}>
      {words.subjects.every}
      <PenIcon name="down" />
    </button>
  );
}
