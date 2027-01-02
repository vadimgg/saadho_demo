import ashNarrow from './ash-narrow.webp';
import ashWide from './ash-wide.webp';
import grain from './grain.webp';
import hand from './hand.json';
import linesNarrow from './lines-narrow.webp';
import linesWide from './lines-wide.webp';
import wall from './wall.webp';

const at = (file) => file.src ?? file;

/** The stone, for the page to lay and for the ash to hold on (paint/ash.py). */
export const STONE = { grain: at(grain), wall: at(wall) };

/** How much ash lies where, before and after, and the hand that moved it; `still`: the three lines as they end, for where nothing can be drawn (paint/still.mjs). */
export const ASH = {
  wide: { ash: at(ashWide), hand: hand.wide, still: at(linesWide) },
  narrow: { ash: at(ashNarrow), hand: hand.narrow, still: at(linesNarrow) },
};
