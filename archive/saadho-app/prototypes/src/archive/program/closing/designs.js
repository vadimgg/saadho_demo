/* Archive: closing designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ProgramClosing } from '../../../components/program/ProgramClosing.jsx';
import { ClosingDrawn } from './ClosingDrawn.jsx';
import { ClosingMala } from './ClosingMala.jsx';
import { ClosingTicket } from './ClosingTicket.jsx';
import { ClosingNumeral } from './ClosingNumeral.jsx';
import { ClosingVow } from './ClosingVow.jsx';

export const DESIGNS = {
  drawn: ClosingDrawn,
  flame: variant(ProgramClosing, { painting: undefined }),
  mala: ClosingMala,
  ticket: ClosingTicket,
  numeral: ClosingNumeral,
  vow: ClosingVow,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  drawn: 'The last word under a Shivalinga drawn in SVG, painted in with its pool and ring of gold.',
  flame: 'The plain closing call on paper with only a lit flame over the line, kept burning.',
  mala: 'A sheet of night where the days are told as a mala of beads round a flame, with days left.',
  ticket: 'A paper pass with a clay stub torn off along a perforation, the deadline set large like a leaf.',
  numeral: "The practice's length as a huge printed numeral, ink rising from clay to gold, the call beside it.",
  vow: 'The photograph of a vow, black and white blooming to colour, the call in cream at its foot.',
};
