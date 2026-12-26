/* Archive: prose designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { ProseNight } from './ProseNight.jsx';
import { ProseBand } from './ProseBand.jsx';
import { ProsePlain } from './ProsePlain.jsx';
import { ProseSacred } from './ProseSacred.jsx';
import { ProseLamp } from './ProseLamp.jsx';
import { ProseKindle } from './ProseKindle.jsx';
import { ProsePatrika } from './ProsePatrika.jsx';
import { ProseUnion } from './ProseUnion.jsx';
import { ProseFolio } from './ProseFolio.jsx';
import { ProseFolioBare } from './ProseFolioBare.jsx';

export const DESIGNS = {
  night: ProseNight,
  band: ProseBand,
  plain: ProsePlain,
  sacred: ProseSacred,
  lamp: ProseLamp,
  kindle: ProseKindle,
  patrika: ProsePatrika,
  union: ProseUnion,
  folio: ProseFolio,
  'folio-bare': ProseFolioBare,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  night: "The letter read in the dark, Gurudev's words lit by one diya, signed off with the sacred line.",
  band: "Gurudev's words in cream on a clay band from edge to edge, a diya painted above them.",
  plain: 'The bare letter on the paper: head, opening line, his words, paragraphs and a closing line.',
  sacred: 'His words on a parchment sheet with a fine rule, the sacred line over the head and an emblem under it.',
  lamp: 'The letter on the paper with his words held in a small pool of lamplight from a painted diya.',
  kindle: 'On the night his words are set large and catch word by word, ember to gold, as you read.',
  patrika: 'His words inside an invitation card whose two clay doors swing open as it rises up the screen.',
  union: 'His words across a band of two grounds, bark and clay, that meet at a pillar of light.',
  folio: 'A magazine feature: a torn-edged photograph, a clay seal, a pull quote and a drop cap.',
  'folio-bare': 'The same editorial folio with no photograph, a brush stroke and the seal where the tear was.',
};
