/* Archive: steps designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { StepsVerses } from '../../../components/program/steps/StepsVerses.jsx';
import { StepsPath } from './StepsPath.jsx';
import { StepsPlain } from './StepsPlain.jsx';
import { StepsDays } from './StepsDays.jsx';
import { StepsAlmanac } from './StepsAlmanac.jsx';
import { StepsRibbons } from './StepsRibbons.jsx';
import { StepsDusk } from './StepsDusk.jsx';
import { StepsChapters } from './StepsChapters.jsx';

export const DESIGNS = {
  // The verses with the flame (the last step's marker) at the head of the night
  verses: variant(StepsVerses, { figure: 'mark' }),
  path: StepsPath,
  plain: StepsPlain,
  days: StepsDays,
  almanac: StepsAlmanac,
  ribbons: StepsRibbons,
  dusk: StepsDusk,
  chapters: StepsChapters,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  verses: 'Steps led by when they happen, the last one a band of night with a lit flame at its head.',
  path: 'Steps along one axis, footprints of brush dabs leading down to a larger lit flame.',
  plain: "Each step's number and title over its words on the sand, then the call and a note.",
  days: 'The whole span as a calendar of brush dots, one a day, with the steps as its key.',
  almanac: 'A ledger of ruled rows, each led by a large figure like Day 1 or 5 Sundays, ending in a flame.',
  ribbons: 'Cards each carrying the whole span as a ribbon of dots, its own days picked out in clay.',
  dusk: 'Steps on the paper, then watercolour ridges darkening into a night with a lit flame, then dawn.',
  chapters: 'Sheets that stack as you scroll, each with a day-by-day meter, the last a night with a flame.',
};
