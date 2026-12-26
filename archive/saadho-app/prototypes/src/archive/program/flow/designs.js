/* Archive: flow designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { FlowPlain } from './FlowPlain.jsx';
import { FlowVigil } from './FlowVigil.jsx';
import { FlowHeld } from './FlowHeld.jsx';
import { FlowDrift } from './FlowDrift.jsx';
import { FlowLantern } from './FlowLantern.jsx';

export const DESIGNS = {
  plain: FlowPlain,
  vigil: FlowVigil,
  held: FlowHeld,
  drift: FlowDrift,
  lantern: FlowLantern,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  plain: "The order of the event as a numbered list, each moment's name over its words, then a closing line.",
  vigil: 'The night as a mala: each moment a rudraksha bead strung on one brush stroke by the scroll, the culmination a flame lit at a rose dawn.',
  held: "The night held on one stage: a screen of scroll brings each moment's painting onto it, large, its words in the painting's dark.",
  drift: "The night as one changing sky: the moments go by as words while the sky behind them takes on each one's painting.",
  lantern: "The night in words with one lantern: only the painting of the moment being read, beside the words or under the header.",
};
