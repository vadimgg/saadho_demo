/* The registry of a program page's section designs: each kind the content may use, and its
   designs by name. A section names its design in the content (`design`); a kind's first is its
   default. Every design of a kind takes the same props (the kind's typedef in
   pages/program/programContent.js), so a new design is one more entry here and nothing else
   changes; one set aside moves to its kind in src/archive/program (never imported from here).
   The closing call is not a section, but is chosen the same way: CLOSING_DESIGNS, below. */
import { variant } from '../../lib/variant.js';
import { ProseShrine } from './prose/ProseShrine.jsx';
import { ListCarousel } from './list/ListCarousel.jsx';
import { MantraMandala } from './mantra/MantraMandala.jsx';
import { StepsVerses } from './steps/StepsVerses.jsx';
import { ScheduleDays } from './schedule/ScheduleDays.jsx';
import { VerseHymn } from './verse/VerseHymn.jsx';
import { VersePillar } from './verse/VersePillar.jsx';
import { VerseChant } from './verse/VerseChant.jsx';
import { VersePrayer } from './verse/VersePrayer.jsx';
import { ProcessLedger } from './process/ProcessLedger.jsx';
import { ProcessPath } from './process/ProcessPath.jsx';
import { ProcessLine } from './process/ProcessLine.jsx';
import { ProcessRows } from './process/ProcessRows.jsx';
import { ProcessSentence } from './process/ProcessSentence.jsx';
import { ContributionOffering } from './contribution/ContributionOffering.jsx';
import { ContributionSplit } from './contribution/ContributionSplit.jsx';
import { ContributionTerms } from './contribution/ContributionTerms.jsx';
import { ContributionCount } from './contribution/ContributionCount.jsx';
import { ContributionSettled } from './contribution/ContributionSettled.jsx';
import { ContributionCard } from './contribution/ContributionCard.jsx';
import { ContributionBand } from './contribution/ContributionBand.jsx';
import { ContributionAside } from './contribution/ContributionAside.jsx';
import { ContributionBar } from './contribution/ContributionBar.jsx';
import { ContributionMargin } from './contribution/ContributionMargin.jsx';
import { ContributionHeadline } from './contribution/ContributionHeadline.jsx';
import { ContributionDock } from './contribution/ContributionDock.jsx';
import { ContributionHeld } from './contribution/ContributionHeld.jsx';
import { FaqAsk } from './faq/FaqAsk.jsx';
import { VoicesCarousel } from './voices/VoicesCarousel.jsx';
import { FlowScenes } from './flow/FlowScenes.jsx';
import { RelatedPath } from './related/RelatedPath.jsx';
import { RelatedSankalpa } from './related/RelatedSankalpa.jsx';
import { RelatedPrint } from './related/RelatedPrint.jsx';
import { RelatedMeasure } from './related/RelatedMeasure.jsx';
import { RelatedNotice } from './related/RelatedNotice.jsx';
import { RelatedPortrait } from './related/RelatedPortrait.jsx';
import { RelatedPane } from './related/RelatedPane.jsx';
import { RelatedSheet } from './related/RelatedSheet.jsx';
import { RelatedDiptych } from './related/RelatedDiptych.jsx';
import { RelatedLayered } from './related/RelatedLayered.jsx';
import { GalleryCards } from './gallery/GalleryCards.jsx';
import { GalleryRing } from './gallery/GalleryRing.jsx';
import { GalleryStrip } from './gallery/GalleryStrip.jsx';
import { GallerySpread } from './gallery/GallerySpread.jsx';
import { GalleryCandle } from './gallery/GalleryCandle.jsx';
import { GalleryRows } from './gallery/GalleryRows.jsx';
import { GalleryLamp } from './gallery/GalleryLamp.jsx';
import { GalleryWindow } from './gallery/GalleryWindow.jsx';
import { GalleryGlow } from './gallery/GalleryGlow.jsx';
import { GalleryNiche } from './gallery/GalleryNiche.jsx';
import { GalleryWindowNumeral } from './gallery/GalleryWindowNumeral.jsx';
import { GalleryWindowLater } from './gallery/GalleryWindowLater.jsx';
import { GalleryWindowMala } from './gallery/GalleryWindowMala.jsx';
import { GalleryWindowLegend } from './gallery/GalleryWindowLegend.jsx';
import { GalleryIndex } from './gallery/GalleryIndex.jsx';
import { ProgramClosing } from './ProgramClosing.jsx';
import { ClosingWord } from './closing/ClosingWord.jsx';
import { ClosingCard } from './closing/ClosingCard.jsx';
import { ClosingHorizon } from './closing/ClosingHorizon.jsx';
import { ClosingTiles } from './closing/ClosingTiles.jsx';
import { ClosingFacing } from './closing/ClosingFacing.jsx';

export const SECTION_DESIGNS = {
  prose: { shrine: ProseShrine },
  // Each experience's icon lit in gold, giving off its glow, in the carousel on the night
  list: { 'gold-lit': variant(ListCarousel, { figure: 'gold', glow: true }) },
  mantra: { mandala: MantraMandala },
  // The verses with the night's painting (the step's backdrop) in the flame's place
  steps: { vibhuti: variant(StepsVerses, { figure: 'painting' }) },
  // Led by its days, on the paper, so the page alternates light and dark after the rhythm's night
  schedule: { 'days-light': variant(ScheduleDays, { surface: 'paper' }) },
  // The poem typeset on the sand, or on the dawn over its painting; centred as a prayer card on
  // the dawn, the tripundra with its bindu under its title (prayer, Mahashivratri's; without the
  // mark, a study: prayer-plain); on a pillar of light;
  // or chanted line by line. Studies of the chant's mark, the client's brushed in gold leaf in
  // place of the tripundra (?study=1&verse=…): the moon over two waves, in the clay
  // (chant-waves) or in its leaf (chant-waves-gold); the tripundra broken by the bindu, in the
  // clay (chant-bindu) or in its leaf (chant-bindu-gold)
  verse: {
    hymn: VerseHymn,
    'hymn-dawn': variant(VerseHymn, { surface: 'dawn' }),
    prayer: VersePrayer,
    'prayer-plain': variant(VersePrayer, { mark: null }),
    pillar: VersePillar,
    chant: VerseChant,
    'chant-waves': variant(VerseChant, { mark: 'moon-over-waves' }),
    'chant-waves-gold': variant(VerseChant, { mark: 'moon-over-waves-gold', markAbove: true, size: 'highlight' }),
    'chant-bindu': variant(VerseChant, { mark: 'tripundra-bindu' }),
    'chant-bindu-gold': variant(VerseChant, { mark: 'tripundra-bindu-gold' }),
  },
  // Picked: the steps on one line of the brush over the misty mountains (line-misty, Mahashivratri's
  // registration). Studies: the same without them, as quiet rows, or as one sentence
  // (?study=1&process=line, rows, sentence). Studies of the path's arrival, the client's, its
  // flame by the way as the other waypoints are, in place of the lamp on the summit
  // (?study=1&process=…): the way ending in the flame, no hills (path-left); that, over the
  // misty Himalaya along the section's foot (path-misty); the last step on a soft card the way
  // comes into (path-card); each step its own mark, a dab, then drops of ghee, then the flame,
  // the way warming toward its gold (path-kindling). Each draws its way with the client's copper
  // thread, thin, in a warm ink; studies of the way over the misty Himalaya in that thread as
  // heavy as it is painted (path-misty-full) or finer still (path-misty-fine), in the other
  // threads of their sheet, thin: the brighter one in gold (path-misty-gold), the dry, broken
  // one (path-misty-dry), the one fading as it nears each waypoint (path-misty-fading), and the
  // brush's thin rule it was first drawn with (path-misty-line)
  process: {
    ledger: ProcessLedger,
    path: ProcessPath,
    'path-left': variant(ProcessPath, { arrival: 'waypoint' }),
    'path-misty': variant(ProcessPath, { arrival: 'waypoint', ground: true }),
    'path-misty-full': variant(ProcessPath, { arrival: 'waypoint', ground: true, weight: 'full' }),
    'path-misty-fine': variant(ProcessPath, { arrival: 'waypoint', ground: true, weight: 'fine' }),
    'path-misty-gold': variant(ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'gold' }),
    'path-misty-dry': variant(ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'dry' }),
    'path-misty-fading': variant(ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'fading' }),
    'path-misty-line': variant(ProcessPath, { arrival: 'waypoint', ground: true, stroke: 'line' }),
    'path-card': variant(ProcessPath, { arrival: 'card' }),
    'path-kindling': variant(ProcessPath, { arrival: 'waypoint', marks: 'kindling' }),
    line: ProcessLine,
    // the line, over the misty Himalaya behind the whole section
    'line-misty': variant(ProcessLine, { ground: true }),
    // the line that, stacked, stands on one centred axis (Panchakshari's rhythm)
    'line-centred': variant(ProcessLine, { stacked: 'centred' }),
    rows: ProcessRows,
    sentence: ProcessSentence,
  },
  // Centred, or as an editorial spread; studies (?study=1&contribution=…): the facts side by
  // side under the figure (terms), the figure in a counted mala's guru bead's place (count),
  // type alone in two columns on one edge (settled), a card led by its figure on the gold (card),
  // a band of the gold across the page (band), the terms beside a small card of the night (aside),
  // the terms read first and the figures and the call on one strip under them (bar), the
  // title and the note hung in a margin, the figures as rate lines beside it (margin), the call
  // set large as the headline, the figures its byline and the terms its deck (headline), the
  // terms as rows by a flame, the figures and the call on a pane riding the screen's foot till it
  // settles after them (dock; dock-night, the pane in the page's night), or held on the screen, the terms shown one at a time as the
  // reader scrolls, the figures and the call always in sight (held)
  contribution: {
    offering: ContributionOffering,
    split: ContributionSplit,
    terms: ContributionTerms,
    count: ContributionCount,
    settled: ContributionSettled,
    card: ContributionCard,
    band: ContributionBand,
    aside: ContributionAside,
    bar: ContributionBar,
    margin: ContributionMargin,
    headline: ContributionHeadline,
    dock: ContributionDock,
    'dock-night': variant(ContributionDock, { tone: 'night' }),
    held: ContributionHeld,
  },
  // What seekers who walked the sadhana say, as a carousel of cards on the sand
  voices: { carousel: VoicesCarousel },
  // The questions asked one at a time, on the night or on the sand
  faq: { 'ask-dark': variant(FaqAsk, { surface: 'night' }), ask: FaqAsk },
  // The night told in its painted scenes, a painting glowing in the dark by each moment; its
  // dawn a sunrise the reader scrolls through (a study: ?study=1&flow=scenes-rising); or that,
  // with every scene on one side, right of its words (a study: ?study=1&flow=scenes-beside)
  flow: {
    scenes: FlowScenes,
    'scenes-rising': variant(FlowScenes, { sunrise: true }),
    'scenes-beside': variant(FlowScenes, { sunrise: true, layout: 'beside' }),
    // The night told in photographs of it, each beside its words, the dawn at their foot a
    // sunrise the reader scrolls through
    'scenes-photos': variant(FlowScenes, { sunrise: true, startLeft: true }),
  },
  // Studies (?study=1&related=…): one centred passage in type, the resolve under the tripundra
  // (sankalpa); the photograph printed on the paper without its card (print); the page told
  // by its name's figure, set large (measure); the passage held in one flat card on the sand,
  // its line that stands out a clay tag, the page a lighter row with its photo in a circle
  // (notice); the photograph large beside the words, out to the screen's edge (portrait); the
  // page a card that is its photograph, its name on a pane of milky glass at its foot (pane);
  // one card in two leaves, the line that stands out a status over the page's name, the
  // photograph printed to the card's edge (diptych); the passage on a sheet laid over the
  // photograph's edge (layered)
  related: {
    path: RelatedPath,
    sankalpa: RelatedSankalpa,
    print: RelatedPrint,
    measure: RelatedMeasure,
    notice: RelatedNotice,
    portrait: RelatedPortrait,
    pane: RelatedPane,
    sheet: RelatedSheet,
    diptych: RelatedDiptych,
    layered: RelatedLayered,
  },
  // Glimpses of the night in photographs, each photo kept in its own shape and coming into its
  // light. Studies (?study=1&gallery=…): a strip of film on the night, run off the screen's
  // edge, lit as each comes in (strip); a photo essay on the paper, laid in uneven pairs
  // (spread); one photo at a time in a lamp's light on the night, a rail of small frames
  // under it (candle); justified rows on the night, lit one by one like lamps (rows). Then the
  // centred row, one photo at its centre and its neighbours cut by the screen's edges either
  // side (useCentre): lit while the row's edges fade into the night (lamp); the neighbours
  // only slivers of themselves, opening into the next as it comes (window); the section's night
  // taking the centre photo's light (glow); every photo whole in one upright frame (niche).
  // And the window's variants, on its stage (WindowStage), each with its own way of bringing in
  // the title and the caption and its own arrows and count: the count a large numeral, the
  // title's lines rising (window-numeral); Earlier and Later round the caption, the title
  // settling like ink (window-later); a mala of beads for the count, the title written with
  // light (window-mala); the photo's name set large with its label and sentence beside the
  // count, its track and round arrows (window-legend). And on a laptop, the photos as a loose
  // cluster beside an index of their names, a name lighting its photo (index). And a ring of
  // close photographs the page's own scroll turns (ring); and a row of cards, a photo over its words on paper, the centre one full size (cards)
  gallery: {
    strip: GalleryStrip,
    ring: GalleryRing,
    cards: GalleryCards,
    'cards-paper': variant(GalleryCards, { surface: 'paper' }),
    spread: GallerySpread,
    candle: GalleryCandle,
    rows: GalleryRows,
    lamp: GalleryLamp,
    window: GalleryWindow,
    glow: GalleryGlow,
    niche: GalleryNiche,
    'window-numeral': GalleryWindowNumeral,
    'window-later': GalleryWindowLater,
    'window-mala': GalleryWindowMala,
    'window-legend': GalleryWindowLegend,
    index: GalleryIndex,
  },
};

/* The closing call's designs (the content's `closing.design`; the first is the default), each
   taking ClosingCall's props (text, note?, cta?, after?, quote?) and a program's painting? and
   mark?. A new one goes in ./closing and is tried with ?study=1&closing=<name>. */
export const CLOSING_DESIGNS = {
  // The watercolour Shivalinga over the last word, in its lamp's light; the lit flame without it
  linga: ProgramClosing,
  // Studies (?study=1&closing=…): Gurudev's words set large under the lit flame, the invitation
  // quieter beneath them (word); the invitation on one sheet lit from its head, his words
  // under it on the page (card); in type along one long stroke of the brush, the line left
  // and the call and his words right (horizon)
  word: ClosingWord,
  card: ClosingCard,
  horizon: ClosingHorizon,
  // Studies (?study=1&closing=…): a few tiles laid on the paper, the invitation on a sheet and
  // the deadline and his words on the sand beside it (tiles); two voices facing each other
  // across a stroke of the brush down the middle, his words left and the invitation right
  // (facing)
  tiles: ClosingTiles,
  facing: ClosingFacing,
};
