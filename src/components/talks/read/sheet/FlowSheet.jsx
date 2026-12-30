import { cx } from '#lib/cx.js';
import { Room } from './Room.jsx';
import { Said } from './Said.jsx';
import { useFlow } from './useFlow.js';
import './flow-sheet.css';

/** In the place of his words, until they are there. They come by their light, and if they don't, it says so. */
const Awaited = ({ words, isLost }) => (
  <p key={isLost ? 'lost' : 'coming'} className={cx('flow-sheet__awaited t-body-s arrive', isLost && 'is-lost')} role="status">
    {isLost ? words.lost : words.coming}
  </p>
);

/**
 * The page's own way of reading what is said: the film in the open paper over the footer's valley, and his words running by, under it,
 * or beside it where the window is wide (flow-sheet.css). The sentence he says is lit and stays at one height; by hand one reads on.
 * Given: README.md, with what the door hands on (useReadingSheet.js);  hour: one of the evening's, at which it stands (useRoomLight.js)
 */
export function FlowSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  const { pieces } = reading;
  // No sign after a line to share it: the talk is shared from under the film
  const bare = { ...reading, given: { ...reading.given, share: undefined } };
  return (
    <Room name="flow" open={open} isAway={along.isAway} onBack={along.back} room={room} flows bar>
      {!pieces && <Awaited words={given.words} isLost={given.text.isLost} />}
      {pieces && (
        <Said key={given.text.language} ref={list} reading={bare} isFull={along.isFree || led !== null} className="flow-sheet t-highlight" />
      )}
    </Room>
  );
}

export default FlowSheet;
