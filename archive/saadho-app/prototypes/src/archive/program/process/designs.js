/* Archive: process designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { ProcessPatrika } from './ProcessPatrika.jsx';
import { ProcessThreshold } from './ProcessThreshold.jsx';
import { ProcessPlain } from './ProcessPlain.jsx';

export const DESIGNS = {
  patrika: ProcessPatrika,
  threshold: ProcessThreshold,
  plain: ProcessPlain,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  patrika: 'Steps as invitation cards on the night, each flap folded to a point and bearing its icon.',
  threshold: "Steps as round arches in a row toward a sanctum light, each doorway holding its step's mark.",
  plain: 'The steps one under another in order, each label over its title and words, then call and note.',
};
