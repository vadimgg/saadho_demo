/* Archive: faq designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { FaqAccordion } from './FaqAccordion.jsx';
import { FaqPlain } from './FaqPlain.jsx';
import { FaqDialogue } from './FaqDialogue.jsx';
import { FaqDialogueFold } from './FaqDialogueFold.jsx';
import { FaqIndex } from './FaqIndex.jsx';

export const DESIGNS = {
  accordion: FaqAccordion,
  plain: FaqPlain,
  dialogue: FaqDialogue,
  'dialogue-fold': FaqDialogueFold,
  index: FaqIndex,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  accordion: 'Each question a row that opens its answer in place, several may stay open, the first starting open.',
  plain: 'Each question a native disclosure on the sand, plain rows with no motion of their own.',
  dialogue: 'Every answer in view, questions left and answers right of a beaded axis, shown as you scroll.',
  'dialogue-fold': 'The same beaded dialogue, folded: each question opens its answer, with one control to show all.',
  index: 'A numbered index of questions with one answer at a time on a sheet beside it, held in view.',
};
