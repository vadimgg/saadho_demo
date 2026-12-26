/* Prototype: the variants of each section kind under study, by name, and the address
   parameters that choose between them (?mantra=row). Once a design is chosen for a kind, its
   component goes into components/program/sections.js and this file, StudyProgramPage and
   StudySwitcher are deleted, with the route's use of them (src/routes.js). */
import { createElement } from 'react';
import { PAINTINGS } from '../../assets.js';
import { SECTION_KINDS } from '../../components/program/sections.js';
import { isZone } from '../../lib/viewerZone.js';
import { ProsePlain } from '../../components/program/prose/ProsePlain.jsx';
import { ProseBand } from '../../components/program/prose/ProseBand.jsx';
import { ProseNight } from '../../components/program/prose/ProseNight.jsx';
import { ProseSacred } from '../../components/program/prose/ProseSacred.jsx';
import { ProseLamp } from '../../components/program/prose/ProseLamp.jsx';
import { ProseKindle } from '../../components/program/prose/ProseKindle.jsx';
import { ProsePatrika } from '../../components/program/prose/ProsePatrika.jsx';
import { ProseUnion } from '../../components/program/prose/ProseUnion.jsx';
import { ProseShrine } from '../../components/program/prose/ProseShrine.jsx';
import { ListPlain } from '../../components/program/list/ListPlain.jsx';
import { ListLitany } from '../../components/program/list/ListLitany.jsx';
import { ListWords } from '../../components/program/list/ListWords.jsx';
import { ListDeck } from '../../components/program/list/ListDeck.jsx';
import { ListCards } from '../../components/program/list/ListCards.jsx';
import { ListFocus } from '../../components/program/list/ListFocus.jsx';
import { ListCarousel } from '../../components/program/list/ListCarousel.jsx';
import { ListScene } from '../../components/program/list/ListScene.jsx';
import { MantraPlain } from '../../components/program/mantra/MantraPlain.jsx';
import { MantraRow } from '../../components/program/mantra/MantraRow.jsx';
import { MantraLadder } from '../../components/program/mantra/MantraLadder.jsx';
import { MantraMandala } from '../../components/program/mantra/MantraMandala.jsx';
import { MantraMandalaGold } from '../../components/program/mantra/MantraMandalaGold.jsx';
import { MantraStupa } from '../../components/program/mantra/MantraStupa.jsx';
import { MantraIndex } from '../../components/program/mantra/MantraIndex.jsx';
import { MantraSwatches } from '../../components/program/mantra/MantraSwatches.jsx';
import { MantraPainted } from '../../components/program/mantra/MantraPainted.jsx';
import { StepsPlain } from '../../components/program/steps/StepsPlain.jsx';
import { StepsPath } from '../../components/program/steps/StepsPath.jsx';
import { StepsDays } from '../../components/program/steps/StepsDays.jsx';
import { StepsVerses } from '../../components/program/steps/StepsVerses.jsx';
import { StepsAlmanac } from '../../components/program/steps/StepsAlmanac.jsx';
import { StepsRibbons } from '../../components/program/steps/StepsRibbons.jsx';
import { StepsDusk } from '../../components/program/steps/StepsDusk.jsx';
import { SchedulePlain } from '../../components/program/schedule/SchedulePlain.jsx';
import { ScheduleRows } from '../../components/program/schedule/ScheduleRows.jsx';
import { ScheduleBand } from '../../components/program/schedule/ScheduleBand.jsx';
import { ScheduleDays } from '../../components/program/schedule/ScheduleDays.jsx';
import { ScheduleTimeline } from '../../components/program/schedule/ScheduleTimeline.jsx';
import { FaqAccordion } from '../../components/program/faq/FaqAccordion.jsx';
import { FaqPlain } from '../../components/program/faq/FaqPlain.jsx';
import { FaqDialogue } from '../../components/program/faq/FaqDialogue.jsx';
import { FaqDialogueFold } from '../../components/program/faq/FaqDialogueFold.jsx';
import { FaqIndex } from '../../components/program/faq/FaqIndex.jsx';
import { ProseFolio } from '../../components/program/prose/ProseFolio.jsx';
import { ProseFolioBare } from '../../components/program/prose/ProseFolioBare.jsx';
import { ListIndex } from '../../components/program/list/ListIndex.jsx';
import { MantraChant } from '../../components/program/mantra/MantraChant.jsx';
import { StepsChapters } from '../../components/program/steps/StepsChapters.jsx';
import { ScheduleSky } from '../../components/program/schedule/ScheduleSky.jsx';
import { FaqAsk } from '../../components/program/faq/FaqAsk.jsx';
import { ProgramClosing } from '../../components/program/ProgramClosing.jsx';
import { ClosingDrawn } from '../../components/program/closing/ClosingDrawn.jsx';
import { ClosingMala } from '../../components/program/closing/ClosingMala.jsx';
import { ClosingTicket } from '../../components/program/closing/ClosingTicket.jsx';
import { ClosingNumeral } from '../../components/program/closing/ClosingNumeral.jsx';
import { ClosingVow } from '../../components/program/closing/ClosingVow.jsx';

// The first variant of a kind is its default
export const STUDY = {
  prose: { night: ProseNight, band: ProseBand, plain: ProsePlain, sacred: ProseSacred, lamp: ProseLamp, kindle: ProseKindle, patrika: ProsePatrika, union: ProseUnion, shrine: ProseShrine, folio: ProseFolio, 'folio-bare': ProseFolioBare },
  list: { carousel: ListCarousel, painted: ListCarouselPainted, focus: ListFocus, words: ListWords, plain: ListPlain, litany: ListLitany, deck: ListDeck, cards: ListCards, scene: ListScene, index: ListIndex },
  mantra: { mandala: MantraMandala, 'mandala-gold': MantraMandalaGold, plain: MantraPlain, row: MantraRow, ladder: MantraLadder, stupa: MantraStupa, index: MantraIndex, swatches: MantraSwatches, chant: MantraChant, painted: MantraPainted },
  steps: { verses: StepsVerses, vibhuti: StepsVersesVibhuti, path: StepsPath, plain: StepsPlain, days: StepsDays, almanac: StepsAlmanac, ribbons: StepsRibbons, dusk: StepsDusk, chapters: StepsChapters },
  schedule: { days: ScheduleDays, timeline: ScheduleTimeline, rows: ScheduleRows, plain: SchedulePlain, band: ScheduleBand, sky: ScheduleSky },
  faq: { ask: FaqAsk, accordion: FaqAccordion, plain: FaqPlain, dialogue: FaqDialogue, 'dialogue-fold': FaqDialogueFold, index: FaqIndex },
};

/** The carousel with each experience's painted icon in its emblem's place */
function ListCarouselPainted(props) {
  return createElement(ListCarousel, { ...props, figure: 'painting' });
}

/** The verses with the night's painting, the tripundra in its mist, in the flame's place */
function StepsVersesVibhuti(props) {
  return createElement(StepsVerses, { ...props, figure: 'painting' });
}

/** The variant of `kind` that `params` (URLSearchParams) names; an unknown name falls back to the first. */
export function variantOf(kind, params) {
  const names = Object.keys(STUDY[kind] ?? {});
  const asked = params.get(kind);
  return names.includes(asked) ? asked : names[0];
}

/* Prototype: the designs of the page's closing call, which is not a section kind but is chosen
   the same way (?closing=mala). The first is the default, ProgramPage's own. */
export const CLOSINGS = { linga: ProgramClosing, drawn: ClosingDrawn, flame: ClosingFlame, mala: ClosingMala, ticket: ClosingTicket, numeral: ClosingNumeral, vow: ClosingVow };

/** The flame the linga replaced: ProgramClosing without the content's painting, so its marker shows */
function ClosingFlame(props) {
  return createElement(ProgramClosing, { ...props, painting: undefined });
}

/** The closing design `params` names; an unknown name falls back to the first. */
export function closingNameOf(params) {
  const asked = params.get('closing');
  return Object.hasOwn(CLOSINGS, asked) ? asked : Object.keys(CLOSINGS)[0];
}

/* Prototype: the looks of the page's opening (PageHero's `look`), chosen the same way
   (?hero=watercolor). The first is the default, the photo edge to edge. */
export const HERO_LOOKS = ['photo', 'watercolor'];

/** The hero's look `params` names; an unknown name falls back to the first. */
export function heroLookOf(params) {
  const asked = params.get('hero');
  return HERO_LOOKS.includes(asked) ? asked : HERO_LOOKS[0];
}

/* Prototype: the colour themes under study (theme-studies.css), chosen the same way
   (?theme=valley). The first is the default, styles/theme.css as it is. */
export const THEMES = ['default', 'valley', 'marigold', 'snowline', 'deodar', 'dusk'];

/** The colour theme `params` names; an unknown name falls back to the first. */
export function themeOf(params) {
  const asked = params.get('theme');
  return THEMES.includes(asked) ? asked : THEMES[0];
}

/* Prototype: paintings a theme has repainted in its own colours, each in place of the one it
   repaints, by that one's src. The theme's CSS sets the night they are painted in
   (--night-painted, theme-studies.css). If the theme is chosen, its painting goes into the
   content in place of the other, and this goes with THEMES. */
const THEME_PAINTINGS = {
  dusk: new Map([
    [PAINTINGS.lingaGlow.src, PAINTINGS.lingaGlowDusk],
    [PAINTINGS.tripundraMist.src, PAINTINGS.tripundraMistDusk],
  ]),
};

/** `content` with each backdrop, a passage's or a step's, in `theme`'s painting of it, where the theme has one. */
export function withThemePaintings(content, theme) {
  const repainted = THEME_PAINTINGS[theme];
  if (!repainted || !Array.isArray(content.sections)) return content;
  const repaint = (part) => {
    const painting = repainted.get(part?.backdrop?.src);
    return painting ? { ...part, backdrop: { ...part.backdrop, ...painting } } : part;
  };
  return {
    ...content,
    sections: content.sections.map((section) => {
      const shown = repaint(section);
      return Array.isArray(shown?.steps) ? { ...shown, steps: shown.steps.map(repaint) } : shown;
    }),
  };
}

/* Prototype: the looks of the phone bottom bar under study (components/nav/tabbar/tabbar-looks.css),
   chosen the same way (?tabbar=orb). The first is the default, tabbar.css as it is. The brush
   looks (tabbar-brush.css) draw the client's brush icons, the current tab in an enso, on a
   floating bar of dark teal, cream or rust. */
export const TABBAR_LOOKS = ['default', 'ring', 'orb', 'arch', 'rise', 'island', 'brush-teal', 'brush-cream', 'brush-rust'];

/** The bottom bar's look `params` names; an unknown name falls back to the first. */
export function tabbarLookOf(params) {
  const asked = params.get('tabbar');
  return TABBAR_LOOKS.includes(asked) ? asked : TABBAR_LOOKS[0];
}

/** SECTION_KINDS with each kind drawn by the variant `params` names. */
export function studyKinds(params) {
  const kinds = { ...SECTION_KINDS };
  for (const kind of Object.keys(STUDY)) kinds[kind] = STUDY[kind][variantOf(kind, params)];
  return kinds;
}

/* Prototype: turning the section navigator on and off from the address, over what the content
   says (its sectionNav): ?sectionnav=1 on, 0 off, join on with a Join at the bar's end (the
   content's way of enabling one, with its short label). Absent, the content decides. */
export const SECTION_NAV_STATES = { on: '1', off: '0', join: 'join' };

/** `content` with its sectionNav as ?sectionnav= (URLSearchParams `params`) asks. */
export function withSectionNav(content, params) {
  const asked = params.get('sectionnav');
  const own = content.sectionNav && typeof content.sectionNav === 'object' ? content.sectionNav : null;
  if (asked === '0') return { ...content, sectionNav: false };
  if (asked === '1') return { ...content, sectionNav: own ?? true };
  if (asked === 'join') return { ...content, sectionNav: { ...own, join: 'Join' } };
  return content;
}

/* Prototype: the marks either side of the bar's name, to choose between: ?navmark=rules (the
   brush divider's halves) or none. Absent, the content decides. */
export const SECTION_NAV_MARKS = ['rules', 'none'];

/** `content` with its sectionNav's mark as ?navmark= asks (left alone when it is off). */
export function withNavMark(content, params) {
  const mark = params.get('navmark');
  if (!SECTION_NAV_MARKS.includes(mark) || content.sectionNav === false) return content;
  const own = content.sectionNav && typeof content.sectionNav === 'object' ? content.sectionNav : null;
  return { ...content, sectionNav: { ...own, mark } };
}

/* Prototype: the viewer's time zone, over the device's, to see the schedule as a viewer
   elsewhere would: ?tz=America/New_York (any IANA zone; ?tz=Asia/Kolkata for India's). */

/** The zone ?tz= names, or null (the device's own) when it names none Intl knows. */
export function viewerZoneOf(params) {
  const zone = params.get('tz');
  return isZone(zone) ? zone : null;
}
