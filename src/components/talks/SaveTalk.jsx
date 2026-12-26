import { PenIcon } from '#components/icons/PenIcon.jsx';
import { save, useKept } from './kept.js';
import { useTalksContext } from './TalksContext.js';
import './save-talk.css';

/** Puts a talk by for later, on this device, or takes it off again. The feature "save". */
export function SaveTalk({ talk }) {
  const { words } = useTalksContext();
  const isSaved = useKept().saved.includes(talk.id);
  return (
    <button type="button" className="save-talk" aria-pressed={isSaved} aria-label={words.talk.save} onClick={() => save(talk.id)}>
      <PenIcon name="save" />
      {isSaved ? words.talk.saved : words.talk.save}
    </button>
  );
}
