/* Archive: schedule designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ScheduleDays } from '../../../components/program/schedule/ScheduleDays.jsx';
import { ScheduleTimeline } from './ScheduleTimeline.jsx';
import { ScheduleRows } from './ScheduleRows.jsx';
import { SchedulePlain } from './SchedulePlain.jsx';
import { ScheduleBand } from './ScheduleBand.jsx';
import { ScheduleSky } from './ScheduleSky.jsx';

export const DESIGNS = {
  // Led by its days, on the night
  days: variant(ScheduleDays, { surface: 'night' }),
  timeline: ScheduleTimeline,
  rows: ScheduleRows,
  plain: SchedulePlain,
  band: ScheduleBand,
  sky: ScheduleSky,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  days: 'The span drawn as one brush stroke on the night, a marker for every day that holds a session.',
  timeline: 'One brush line with a station per session, its day in clay beside the name and time.',
  rows: "Centred ruled rows, one per session, under the batch's Devanagari word written between two strokes.",
  plain: 'Every batch one under another: session name, days and time, then the local-time link and notes.',
  band: 'The batches and sessions on a band of night, the tabs a toggle, the notes back on paper.',
  sky: "A round dial of day over night, the chosen batch's hour a sun or lamp that travels the rim.",
};
