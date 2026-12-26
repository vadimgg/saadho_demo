import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { FlowScenes } from '#sections/Flow/FlowScenes.jsx';
import { GalleryCards } from '#sections/Gallery/GalleryCards.jsx';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import { ListCarousel } from '#sections/List/ListCarousel.jsx';
import { MantraMandala } from '#sections/Mantra/MantraMandala.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { RelatedSheet } from '#sections/Related/RelatedSheet.jsx';
import { SatsangHero } from '#sections/SatsangHero/SatsangHero.jsx';
import { ScheduleDays } from '#sections/Schedule/ScheduleDays.jsx';
import { StepsVerses } from '#sections/Steps/StepsVerses.jsx';
import { TalksPage } from '#sections/Talks/TalksPage.jsx';
import { VerseChant } from '#sections/Verse/VerseChant.jsx';
import { VoicesCarousel } from '#sections/Voices/VoicesCarousel.jsx';
import { ClosingCard } from './closing/ClosingCard.jsx';
import { ClosingFacing } from './closing/ClosingFacing.jsx';
import { ClosingHorizon } from './closing/ClosingHorizon.jsx';
import { ClosingTiles } from './closing/ClosingTiles.jsx';
import { ClosingWord } from './closing/ClosingWord.jsx';
import { GalleryCandle } from './gallery/GalleryCandle.jsx';
import { GalleryGlow } from './gallery/GalleryGlow.jsx';
import { GalleryIndex } from './gallery/GalleryIndex.jsx';
import { GalleryLamp } from './gallery/GalleryLamp.jsx';
import { GalleryNiche } from './gallery/GalleryNiche.jsx';
import { GalleryRing } from './gallery/GalleryRing.jsx';
import { GalleryRows } from './gallery/GalleryRows.jsx';
import { GallerySpread } from './gallery/GallerySpread.jsx';
import { GalleryStrip } from './gallery/GalleryStrip.jsx';
import { GalleryWindow } from './gallery/GalleryWindow.jsx';
import { GalleryWindowLater } from './gallery/GalleryWindowLater.jsx';
import { GalleryWindowLegend } from './gallery/GalleryWindowLegend.jsx';
import { GalleryWindowMala } from './gallery/GalleryWindowMala.jsx';
import { GalleryWindowNumeral } from './gallery/GalleryWindowNumeral.jsx';
import { ProcessLedger } from './process/ProcessLedger.jsx';
import { ProcessPath } from './process/ProcessPath.jsx';
import { ProcessRows } from './process/ProcessRows.jsx';
import { ProcessSentence } from './process/ProcessSentence.jsx';
import { RelatedDiptych } from './related/RelatedDiptych.jsx';
import { RelatedLayered } from './related/RelatedLayered.jsx';
import { RelatedMeasure } from './related/RelatedMeasure.jsx';
import { RelatedNotice } from './related/RelatedNotice.jsx';
import { RelatedPane } from './related/RelatedPane.jsx';
import { RelatedPath } from './related/RelatedPath.jsx';
import { RelatedPortrait } from './related/RelatedPortrait.jsx';
import { RelatedPrint } from './related/RelatedPrint.jsx';
import { RelatedSankalpa } from './related/RelatedSankalpa.jsx';
import { CardsOpens } from './talks/CardsOpens.jsx';
import { CardsWords } from './talks/CardsWords.jsx';
import { FiltersLeaf } from './talks/FiltersLeaf.jsx';
import { FindCorner } from './talks/FindCorner.jsx';
import { FindHours } from './talks/FindHours.jsx';
import { FindLands } from './talks/FindLands.jsx';
import { FindLeaf } from './talks/FindLeaf.jsx';
import { FindLine } from './talks/FindLine.jsx';
import { FindMarks } from './talks/FindMarks.jsx';
import { FindPoem } from './talks/FindPoem.jsx';
import { FindSentence } from './talks/FindSentence.jsx';
import { MoreMala } from './talks/MoreMala.jsx';
import { MoreThread } from './talks/MoreThread.jsx';
import { MoreYears } from './talks/MoreYears.jsx';
import { VerseHymn } from './verse/VerseHymn.jsx';
import { VersePillar } from './verse/VersePillar.jsx';
import { VersePrayer } from './verse/VersePrayer.jsx';

/*
  The designs under study, tried over a page's own on its study page (/study/…). To try a new one,
  put it in its kind's folder here (Name.jsx, name.css and its hooks, all with its own prefix) and
  add its line to STUDIES: it shows in the section's menu, and at /study/programs/…?<kind>=<name>.

  To pick one: move it to its kind's folder in src/sections, give it a default export (island) as
  the others there have, add its name to the kind's `designs` and draw it in the kind's .astro;
  then name it in the page's MDX. To set one aside: move it to archive/.

  Every design of a kind takes the same content (src/sections/<Kind>/<kind>.js, `read`), and
  beside it here, the props that make its look.
*/

/** What draws each kind's picked designs, the ones its pages may name. */
export const PICKED = {
  hero: ProgramHero,
  prose: ProseShrine,
  flow: FlowScenes,
  verse: VerseChant,
  related: RelatedSheet,
  process: ProcessLine,
  gallery: GalleryCards,
  faq: FaqAsk,
  mantra: MantraMandala,
  list: ListCarousel,
  steps: StepsVerses,
  voices: VoicesCarousel,
  schedule: ScheduleDays,
  closing: ProgramClosing,
  satsanghero: SatsangHero,
  talks: TalksPage,
};

/** The designs under study, by kind and name: [what draws it, the props that make its look]. Of a
    section of several parts, by part and name: the props that make its look. */
export const STUDIES = {
  talks: {
    // How a talk is found: { Find }, given what src/sections/Talks/find/README.md says
    find: {
      // The title is a sentence, "Talks on anger", and the way to change what it says
      sentence: { Find: FindSentence },
      // Five painted places, from the valley's day to the night, the subjects standing in them
      lands: { Find: FindLands },
      // Five signs in gold leaf in one row, the subjects of the chosen one under it
      marks: { Find: FindMarks },
      // A title, a word and the search in one row over the films; the word opens every subject on a wide sheet
      leaf: { Find: FindLeaf },
      // No head over the films: a title, a word and the search in a cell beside the newest, which unfolds
      // into every subject down that column
      corner: { Find: FindCorner },
      // What people come with, in a few lines, and one for one's own words; no picture
      poem: { Find: FindPoem },
      // One valley, whole; the five places are five hours of its day, along a brushed line
      hours: { Find: FindHours },
      // One small line of words over the films; every subject unfolds under it, in the page
      line: { Find: FindLine },
    },
    // The three parts of the head `daybreak`, given what src/sections/Talks/find/README.md says ("Its parts").
    // How one comes to subjects from it: { Tags }
    tags: {},
    // Its search, at rest and in use: { Search }
    search: {},
    // How every subject, language and length open: { Filters }
    filters: {
      // On a sheet across the page, every name in one look
      leaf: { Filters: FiltersLeaf },
    },
    // How a talk stands in the list: { Cards }
    card: {
      // Rows that open where they stand, as many as one likes: the film and all that is told of it
      opens: { Cards: CardsOpens },
      // What it is about leads; its film stands whole beside it, growing out of the paper
      words: { Cards: CardsWords },
    },
    // How one goes on through the list: { More }, given what src/sections/Talks/more/README.md says
    more: {
      // The list in chapters, a year each; the year one is in stays in sight, and opens the others
      years: { More: MoreYears },
      // The years on a thread down the list's edge, a bead on it where one is
      thread: { More: MoreThread },
      // A mala of the months at the list's head and foot, drawn along with a finger
      mala: { More: MoreMala },
    },
  },
  flow: {
    // The night in its painted scenes, a painting glowing by each moment; its dawn a sunrise to
    // scroll through (rising); or that with every scene on one side, right of its words (beside)
    scenes: [FlowScenes],
    'scenes-rising': [FlowScenes, { sunrise: true }],
    'scenes-beside': [FlowScenes, { sunrise: true, layout: 'beside' }],
  },
  verse: {
    // Typeset on the sand, or on the dawn over its painting
    hymn: [VerseHymn],
    'hymn-dawn': [VerseHymn, { surface: 'dawn' }],
    // A prayer card on the dawn, under the tripundra, or without it
    prayer: [VersePrayer],
    'prayer-plain': [VersePrayer, { mark: null }],
    // On a pillar of light
    pillar: [VersePillar],
    // The chant under other marks: the tripundra, the moon over the waves in clay, the tripundra
    // broken by the bindu in clay and in gold
    chant: [VerseChant],
    'chant-waves': [VerseChant, { mark: 'moon-over-waves' }],
    'chant-bindu': [VerseChant, { mark: 'tripundra-bindu' }],
    'chant-bindu-gold': [VerseChant, { mark: 'tripundra-bindu-gold' }],
  },
  related: {
    // A path to the page; one centred passage under the tripundra (sankalpa); the photograph on
    // the paper without a card (print); the page by its name's figure, large (measure); a card on
    // the sand with the page a lighter row (notice)
    path: [RelatedPath],
    sankalpa: [RelatedSankalpa],
    print: [RelatedPrint],
    measure: [RelatedMeasure],
    notice: [RelatedNotice],
    // The photograph out to the screen's edge (portrait); the page a card that is its photograph
    // (pane); one card in two leaves (diptych); the passage laid over the photograph's edge (layered)
    portrait: [RelatedPortrait],
    pane: [RelatedPane],
    diptych: [RelatedDiptych],
    layered: [RelatedLayered],
  },
  process: {
    // Entries in a ledger; a way winding up to a lamp on the summit
    ledger: [ProcessLedger],
    path: [ProcessPath],
    // The way ending in the flame: no hills (left), over the misty Himalaya (misty), its thread as
    // heavy as painted (full), finer (fine), gold, dry, fading, or the brush's thin rule (line)
    'path-left': [ProcessPath, { arrival: 'waypoint' }],
    'path-misty': [ProcessPath, { arrival: 'waypoint', ground: true }],
    'path-misty-full': [ProcessPath, { arrival: 'waypoint', ground: true, weight: 'full' }],
    'path-misty-fine': [ProcessPath, { arrival: 'waypoint', ground: true, weight: 'fine' }],
    'path-misty-gold': [ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'gold' }],
    'path-misty-dry': [ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'dry' }],
    'path-misty-fading': [ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'fading' }],
    'path-misty-line': [ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'line' }],
    // The last step on a soft card (card); each step its own mark, warming to gold (kindling)
    'path-card': [ProcessPath, { arrival: 'card' }],
    'path-kindling': [ProcessPath, { arrival: 'waypoint', marks: 'kindling' }],
    // The page's line without its mountains; quiet rows; one sentence
    line: [ProcessLine],
    rows: [ProcessRows],
    sentence: [ProcessSentence],
  },
  gallery: {
    // A strip of film on the night; a ring the page's scroll turns; the cards on the night
    strip: [GalleryStrip],
    ring: [GalleryRing],
    cards: [GalleryCards],
    // A photo essay in uneven pairs; one at a time in a lamp's light; justified rows, lit like lamps
    spread: [GallerySpread],
    candle: [GalleryCandle],
    rows: [GalleryRows],
    // One photo at the centre, its neighbours cut by the screen's edges: lit (lamp), slivers that
    // open into the next (window), the night taking its light (glow), whole in one frame (niche)
    lamp: [GalleryLamp],
    window: [GalleryWindow],
    glow: [GalleryGlow],
    niche: [GalleryNiche],
    // The window with its count a large numeral, Earlier and Later round the caption, a mala of
    // beads, or the photo's name set large
    'window-numeral': [GalleryWindowNumeral],
    'window-later': [GalleryWindowLater],
    'window-mala': [GalleryWindowMala],
    'window-legend': [GalleryWindowLegend],
    // On a laptop, a loose cluster beside an index of the photos' names
    index: [GalleryIndex],
  },
  faq: {
    // The questions on the sand
    ask: [FaqAsk],
  },
  closing: {
    // Gurudev's words large under the lit flame (word); the invitation on a sheet lit from its head
    // (card); along one long stroke of the brush (horizon); tiles on the paper; two voices facing
    word: [ClosingWord],
    card: [ClosingCard],
    horizon: [ClosingHorizon],
    tiles: [ClosingTiles],
    facing: [ClosingFacing],
  },
};
