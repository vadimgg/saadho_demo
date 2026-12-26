/* Prototype: everything set aside, as the gallery (ArchivePage) shows it. Each kind's designs
   are registered in its own folder (program/<kind>/designs.js), which is where a design
   archived from components/program/sections.js goes; the looks are listed here by the names
   their CSS keys on. */
import { DESIGNS as prose, NOTES as proseNotes } from './program/prose/designs.js';
import { DESIGNS as list, NOTES as listNotes } from './program/list/designs.js';
import { DESIGNS as mantra, NOTES as mantraNotes } from './program/mantra/designs.js';
import { DESIGNS as steps, NOTES as stepsNotes } from './program/steps/designs.js';
import { DESIGNS as schedule, NOTES as scheduleNotes } from './program/schedule/designs.js';
import { DESIGNS as verse, NOTES as verseNotes } from './program/verse/designs.js';
import { DESIGNS as flow, NOTES as flowNotes } from './program/flow/designs.js';
import { DESIGNS as process, NOTES as processNotes } from './program/process/designs.js';
import { DESIGNS as contribution, NOTES as contributionNotes } from './program/contribution/designs.js';
import { DESIGNS as faq, NOTES as faqNotes } from './program/faq/designs.js';
import { DESIGNS as related, NOTES as relatedNotes } from './program/related/designs.js';
import { DESIGNS as closings, NOTES as closingNotes } from './program/closing/designs.js';

/** Section designs by kind, in the order the gallery's chapters come */
export const ARCHIVED_SECTIONS = { prose, list, mantra, steps, schedule, verse, flow, process, contribution, faq, related };

/** Closing calls (ProgramClosing's place on a program page) */
export const ARCHIVED_CLOSINGS = closings;

/** Each archived design's line, by kind (closings under 'closing') */
export const ARCHIVED_NOTES = { prose: proseNotes, list: listNotes, mantra: mantraNotes, steps: stepsNotes, schedule: scheduleNotes, verse: verseNotes, flow: flowNotes, process: processNotes, contribution: contributionNotes, faq: faqNotes, related: relatedNotes, closing: closingNotes };

/** Colour themes by name, each with its line (themes.css; `original` is the base palette, which has no block) */
export const ARCHIVED_THEMES = {
  original: 'The base palette with no theme on: warm cream paper and bark brown, clay and ochre gold.',
  marigold: "The sand turns a wash of the valley's marigold gold, and the lamps and names are lit brighter.",
  snowline: 'The sand cools to snow in shade and the lines to slate, while paper, night and gold stay warm.',
  deodar: 'The night deepens to forest olive and the sand to pale sage, lit by marigold gold.',
};

/** The bottom bar's looks by name, each with its line (nav/tabbar-looks.css, on <html data-tabbar>);
    `default`, the plain bar of tabbar.css, sets no look at all */
export const ARCHIVED_BAR_LOOKS = {
  default: 'The plain bar: line icons and labels, the current tab in clay, no special centre.',
  ring: "The centre tab's icon sits in a fine circle, faintly filled when it is the current page.",
  orb: "The centre tab's icon on a disc of the logo's clay, set inside the bar.",
  arch: 'The bar swells into a low hill round the centre, its larger icon up in the hill.',
  rise: 'A larger clay disc lifted half out of the bar, cradled by the hill.',
  island: 'The bar floats off the screen foot as a rounded pane, its centre an orb.',
  brush: "Brushed ink and gold icons on glass, the current tab lit in a painted enso over the bar's edge.",
  'brush-orb': "The brushed bar with the current tab's icon on a raised glass disc half out of the bar.",
};

/** Drawings of the painted bar's Menu by name, each with its line (nav/menu-icons.css, on <html data-menu-icon>) */
export const ARCHIVED_MENU_ICONS = {
  strokes: "The client's three brushed strokes, the classic menu mark in gold.",
  mark: "The logo's mark in a light hand: its dot over two waves.",
  'mark-bold': 'The same logo mark in a fuller, heavier brush.',
  waves: "Two brushed waves, the logo's, closing to a painted x when the menu opens.",
};
