import { AshStroke } from './AshStroke.jsx';
import './mark-sign.css';

/** What stands before each confirmation in the window: a small piece of the night, and on it, once it is confirmed, its stroke of ash. All three are the mark, without the point: that one isn't ours to put. */
export function MarkSign({ isConfirmed, index }) {
  return (
    <span className="mark-sign" data-on={isConfirmed || undefined}>
      <AshStroke index={index} />
    </span>
  );
}
