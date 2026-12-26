/* Archive: verse designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { VersePothi } from './VersePothi.jsx';
import { VersePlain } from './VersePlain.jsx';

export const DESIGNS = {
  pothi: VersePothi,
  plain: VersePlain,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  pothi: 'The poem on a palm-leaf pothi, a long pale gold sheet with ruled margins and cord holes at each end.',
  plain: "The poem centred on the sand, one line to a row, signed with the author's name.",
};
