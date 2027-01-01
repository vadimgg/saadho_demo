import { whole } from '../../given/lineBreaks.js';

/** "A sacred bond that carries you from … to …, from … to …, from … to …": each "from" begins a line, and a line that is too long for the screen parts before its "to", in all three alike. */
export const LastWords = ({ text }) =>
  text.split(/ (?=from )/).map((line, i) => {
    // The words before the first "from" are left to break as they will
    const halves = i === 0 ? [line] : line.split(/ (?=to )/).map(whole);
    return (
      <span key={line} className="gold-end__line">
        {i > 0 && ' '}
        {halves.join(' ')}
      </span>
    );
  });
