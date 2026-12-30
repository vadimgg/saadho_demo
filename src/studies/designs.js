import { NextOpens } from '#components/talks/next/NextOpens.jsx';
import { AmongHero } from '#sections/AmongHero/AmongHero.jsx';
import { ArticlesPage } from '#sections/Articles/ArticlesPage.jsx';
import { ClosingAmong } from '#sections/Closing/ClosingAmong.jsx';
import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { FlowScenes } from '#sections/Flow/FlowScenes.jsx';
import { GalleryCards } from '#sections/Gallery/GalleryCards.jsx';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import { ListCarousel } from '#sections/List/ListCarousel.jsx';
import { MantraMandala } from '#sections/Mantra/MantraMandala.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { PeopleRow } from '#sections/People/PeopleRow.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { RelatedSheet } from '#sections/Related/RelatedSheet.jsx';
import { RolesWall } from '#sections/Roles/RolesWall.jsx';
import { SatsangHero } from '#sections/SatsangHero/SatsangHero.jsx';
import { SceneSheet } from '#sections/SceneSheet/SceneSheet.jsx';
import { ScheduleDays } from '#sections/Schedule/ScheduleDays.jsx';
import { StepsVerses } from '#sections/Steps/StepsVerses.jsx';
import { MoreYears } from '#sections/parts/list/more/MoreYears.jsx';
import { TalksPage } from '#sections/Talks/TalksPage.jsx';
import { TalkPage } from '#components/talks/TalkPage.jsx';
import { VerseChant } from '#sections/Verse/VerseChant.jsx';
import { VoicesCarousel } from '#sections/Voices/VoicesCarousel.jsx';
import { WaysBoard } from '#sections/Ways/WaysBoard.jsx';
import { WordsFoot } from './amonghero/WordsFoot.jsx';
import { WordsGold } from './amonghero/WordsGold.jsx';
import { WordsLow } from './amonghero/WordsLow.jsx';
import { BetweenBeads, BetweenHorizon, BetweenLamp, BetweenStroke, BetweenTouches } from './article/Between.jsx';
import { BetweenDryAlternating } from './article/BetweenAlternating.jsx';
import { BetweenPair } from './article/BetweenPair.jsx';
import { BetweenRound } from './article/BetweenRound.jsx';
import { PetalEnd } from './article/folio/PetalEnd.jsx';
import { QuoteFolio, QuotePetal } from './article/folio/QuoteFolio.jsx';
import { StartPetal } from './article/folio/StartPetal.jsx';
import { QuoteMist, QuoteIndigo } from './article/paint/QuotePainting.jsx';
import { TitleMarks } from './article/marked/TitleMarks.jsx';
import { Underlined } from './article/underline/Underlined.jsx';
import { QuoteClay } from './article/land/QuoteClay.jsx';
import { QuoteMark } from './article/QuoteMark.jsx';
import { QuoteMarkBoth, QuoteMarkGold, QuoteMarkOne, QuoteMarkTurn, QuoteMarkWhite } from './article/mark/QuoteMarks.jsx';
import { QuoteNight } from './article/QuoteNight.jsx';
import { QuoteSetIn } from './article/QuoteSetIn.jsx';
import { QuoteDrop, QuoteLeaf, QuoteWaist } from './article/QuoteShape.jsx';
import { QuoteUpright } from './article/QuoteUpright.jsx';
import { QuoteWash } from './article/QuoteWash.jsx';
import { StartCalm } from './article/start/StartCalm.jsx';
import { StartCapitals } from './article/start/StartCapitals.jsx';
import { StartFlower } from './article/start/StartFlower.jsx';
import { StartMargin } from './article/start/StartMargin.jsx';
import { StartPainted } from './article/start/StartPainted.jsx';
import { DawnEnd } from './article/light/DawnEnd.jsx';
import { LampEnd } from './article/light/LampEnd.jsx';
import { LineEnd } from './article/light/LineEnd.jsx';
import { LetterEnd } from './article/letter/LetterEnd.jsx';
import { BetweenBilva } from './article/signs/BetweenBilva.jsx';
import { BetweenMargin } from './article/margin/BetweenMargin.jsx';
import { QuoteMargin } from './article/margin/QuoteMargin.jsx';
import { BetweenMoon } from './article/signs/BetweenMoon.jsx';
import { BetweenMountains } from './article/signs/BetweenMountains.jsx';
import { BetweenWave } from './article/signs/BetweenWave.jsx';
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
import { STAMPS } from './night/marks.js';
import { ProcessLedger } from './process/ProcessLedger.jsx';
import { ProcessPath } from './process/ProcessPath.jsx';
import { ProcessQuiet } from './process/ProcessQuiet.jsx';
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
import { NextAsked } from './talk/NextAsked.jsx';
import { NextLight } from './talk/NextLight.jsx';
import { NextOnward } from './talk/NextOnward.jsx';
import { NextRows } from './talk/NextRows.jsx';
import { NextThread } from './talk/NextThread.jsx';
import { ReadBeads } from './talk/ReadBeads.jsx';
import { FilmMelts, FilmSoft } from './talk/FilmComes.jsx';
import { ReadDusk, ReadValley } from './talk/ReadDusk.jsx';
import { ReadPanel } from './talk/ReadPanel.jsx';
import { ReadText } from './talk/ReadText.jsx';
import { BarHeader } from './talks/BarHeader.jsx';
import { BarStrip } from './talks/BarStrip.jsx';
import { FindsTurns } from '#sections/Talks/found/FindsLeaf.jsx';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { CardsDrawer } from './talks/CardsDrawer.jsx';
import { CardsOpens } from './talks/CardsOpens.jsx';
import { CardsPlain } from './talks/CardPlain.jsx';
import { CardsWords } from './talks/CardsWords.jsx';
import { FindsMoments } from './talks/FindsMoments.jsx';
import { FindsPlaces } from './talks/FindsPlaces.jsx';
import { FindsRows } from './talks/FindsRows.jsx';
import { AboutFolded } from './talk/about/AboutFolded.jsx';
import { AboutPlain } from './talk/about/AboutPlain.jsx';
import { AboutTold } from './talk/about/AboutTold.jsx';
import { AboutValley } from './talk/about/AboutValley.jsx';
import { AboutVoice } from './talk/about/AboutVoice.jsx';
import { FindsCorner } from './talks/found/FindsCorner.jsx';
import { FindsRoom } from './talks/found/FindsRoom.jsx';
import { FindsStage } from './talks/found/FindsStage.jsx';
import { FindCorner } from './talks/FindCorner.jsx';
import { FindLeaf } from './talks/FindLeaf.jsx';
import { FindLine, FindLineTitle } from './talks/FindLine.jsx';
import { FindPoem } from './talks/FindPoem.jsx';
import { MoreRests } from '#sections/parts/list/more/MoreRests.jsx';
import { MoreButton } from './talks/MoreButton.jsx';
import { MoreMala } from './talks/MoreMala.jsx';
import { MoreThread } from './talks/MoreThread.jsx';
import { SearchNight } from './talks/SearchNight.jsx';
import { SearchSwapped } from './talks/SearchSwapped.jsx';
import { SearchFiltered } from '#sections/parts/list/find/SearchFiltered.jsx';
import { SearchPaper } from './talks/SearchPaper.jsx';
import { TagsPlaces } from './talks/TagsPlaces.jsx';
import { TagsFilter } from './talks/TagsFilter.jsx';
import { TagsSelects } from './talks/TagsSelects.jsx';
import { TagsTopics } from './talks/TagsTopics.jsx';
import { TagsStill } from './talks/TagsStill.jsx';
import { SearchSky } from './talks/SearchSky.jsx';
import { TagsWords } from './talks/TagsWords.jsx';
import { RolesCards } from './roles/cards/RolesCards.jsx';
import { RolesLeaf } from './roles/leaf/RolesLeaf.jsx';
import { RolesLines } from './roles/lines/RolesLines.jsx';
import { SceneMisted } from './scenesheet/SceneMisted.jsx';
import { VerseHymn } from './verse/VerseHymn.jsx';
import { VersePillar } from './verse/VersePillar.jsx';
import { VersePrayer } from './verse/VersePrayer.jsx';

/*
  The designs under study, tried over a page's own on its study page (/study/…). To try a new one,
  put it in its kind's folder here (Name.jsx, name.css and its hooks, all with its own prefix) and
  add its line to STUDIES: it shows in the page's Studies panel, and at /study/programs/…?<kind>=<name>.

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
  amonghero: AmongHero,
  people: PeopleRow,
  scenesheet: SceneSheet,
  ways: WaysBoard,
  roles: RolesWall,
  talks: TalksPage,
  talk: TalkPage,
  articles: ArticlesPage,
};

/** The designs under study, by kind and name: [what draws it, the props that make its look]. Of a
    section of several parts, by part and name: the props that make its look. */
export const STUDIES = {
  talks: {
    // How a video comes up out of its picture as the theater opens: { Comes } (talk/FilmComes.jsx)
    film: {
      // The picture’s light goes down, warm, and what is left of it is gone before the video comes
      soft: { Comes: FilmSoft },
      // Picture and video melt into each other, and for a moment both are seen. The page's own before `cinema`
      melts: { Comes: FilmMelts },
    },
    // How a talk is found: { Find }, given what src/sections/parts/list/find/README.md says
    find: {
      // A title, a word and the search in one row over the films; the word opens every subject on a wide sheet
      leaf: { Find: FindLeaf },
      // No head over the films: a title, a word and the search in a cell beside the newest, which unfolds
      // into every subject down that column
      corner: { Find: FindCorner },
      // What people come with, in a few lines, and one for one's own words; no picture
      poem: { Find: FindPoem },
      // One small line of words over the films; every subject unfolds under it, in the page
      line: { Find: FindLine },
      // The same; what is looked for is written where the title stood, in its letters, on the words' own line
      'line-title': { Find: FindLineTitle },
    },
    // The two parts of the head `daybreak`, given what src/sections/parts/list/find/README.md says ("Its parts").
    // How one comes to subjects from it: { Tags }
    tags: {
      // What people come with, in a few plain words
      words: { Tags: TagsWords },
      // None: the title, the search, and the films sooner. The words are the search's
      still: { Tags: TagsStill },
      // Five places, each a door to several subjects. The page's own before the beads
      places: { Tags: TagsPlaces },
      // Every topic as a word in one row, and under the open one its tags; the head stays as it is
      topics: { Tags: TagsTopics },
      // The whole filter in rows with their names: the language, the topics, the tags of the open one and the length
      filter: { Tags: TagsFilter },
      // One quiet line, Filters, with the language and the topics as dropdowns on paper; under it the tags of the open topic
      selects: { Tags: TagsSelects },
    },
    // Its search, at rest and in use: { Search }
    search: {
      // That one with its ends changed over: the subjects at the left, the search at the right
      swapped: { Search: SearchSwapped },
      // The page's own before the one box: the subjects in a dropdown at the pill's right end
      filtered: { Search: SearchFiltered },
      // A field in the night, under the title. The page's own before `rise`
      night: { Search: SearchNight },
      // The field is a folded sheet: pressed, it opens over the films, and what one can look by is on it
      paper: { Search: SearchPaper },
      // One looks up: the valley sinks, and there is only night, a line to write on, and words
      sky: { Search: SearchSky },
    },
    // How a talk stands in the list: { Cards }
    card: {
      // The page's own card with only its title, its length and month, and two ways under it: the talk, and its details
      plain: { Cards: CardsPlain },
      // The newest large; "Read on" draws the film back into the corner, and the words rise into its place. The page's own before `below`
      turns: { Cards: CardsDetails },
      // Each film whole, by turns on the left and on the right, on a sheet of paper that slides out from under it with
      // what is asked in the talk
      drawer: { Cards: CardsDrawer },
      // Rows that open where they stand, as many as one likes: the film and all that is told of it
      opens: { Cards: CardsOpens },
      // What it is about leads; its film stands whole beside it, growing out of the paper
      words: { Cards: CardsWords },
    },
    // How one goes on through the list: { More }, given what src/sections/parts/list/more/README.md says
    more: {
      // A foot whose name opens the next films, with the years and months under it. The talks' own before `years`
      rests: { More: MoreRests },
      // The same chapters, and a plain button at their foot
      years: { More: MoreYears },
      // A button at its foot that adds the next, and how many of all are on show. The page's own before `years`
      button: { More: MoreButton },
      // The years on a thread down the list's edge, a bead on it where one is
      thread: { More: MoreThread },
      // A mala of the months at the list's head and foot, drawn along with a finger
      mala: { More: MoreMala },
    },
    // What stays at hand once the head has gone by: { Bar }
    bar: {
      // In the header's own line, over its one pane of glass: the site's links give it their place
      header: { Bar: BarHeader },
      // A strip under the header. The page's own before the pebble
      strip: { Bar: BarStrip },
    },
    // How what a search finds is shown: { Finds }, given what src/sections/Talks/found/README.md says
    found: {
      // A found talk's film draws back into its corner, and what was found rises into its place. The page's own before `leaf` opened below
      turns: { Finds: FindsTurns },
      // Rows, each with a line that says where. The page's own before `leaf`
      rows: { Finds: FindsRows },
      // Films in one list, each with the moment it was found at on its picture, or its question under it
      moments: { Finds: FindsMoments },
      // A group for each kind of place, and a form for each group
      places: { Finds: FindsPlaces },
      // Films that say why on their foot; pressed, the lights go down, and the film comes forward with all that was found
      room: { Finds: FindsRoom },
      // Films that say why under their title; opened, the film draws back into its corner and leaves a paper in its place
      corner: { Finds: FindsCorner },
      // A list, and beside it one film with all that was found in it, which stays; narrower, each opens in the list
      stage: { Finds: FindsStage },
    },
  },
  talk: {
    // How a video comes up out of its picture as the theater opens: { Comes } (talk/FilmComes.jsx)
    film: {
      // The picture’s light goes down, warm, and what is left of it is gone before the video comes
      soft: { Comes: FilmSoft },
      // Picture and video melt into each other, and for a moment both are seen. The page's own before `cinema`
      melts: { Comes: FilmMelts },
    },
    // Its title and what it is about, right under the film: { About }, given what src/components/talks/about/README.md says
    about: {
      // One thing under another, and a small window on the valley, which opens to read what is said. The page's own before `book`
      plain: { About: AboutPlain },
      // The title, large, until he speaks: then it goes down into a small line, and what he says stands in its place
      voice: { About: AboutVoice },
      // One paragraph tells all of it, title, summary and subjects; as he speaks his words run on in it
      told: { About: AboutTold },
      // As little as there can be: the rest is folded into the title, and Save and Share are coins on the film's edge
      folded: { About: AboutFolded },
      // The film, the title and his words in one landscape: the open sky over the valley
      valley: { About: AboutValley },
    },
    // How what is said in a talk is read, on its own page. The play button is chosen separately.
    read: {
      // A paper that opens under its title, with all the lines and their times. The page's own before `sky`
      panel: { Read: ReadPanel },
      // The whole talk at a glance, a mala of its passages: the one being said lies open, a word is shown in each
      beads: { Read: ReadBeads },
      // It runs on the paper as a page to read; the film goes along, small in the margin
      text: { Read: ReadText },
      // One sentence under the film; a press, and it is evening: the film and his words alone over the valley, a flame
      // beside the sentence being said
      dusk: { Read: ReadDusk },
      // As `dusk`, by day: a list of what he says, over the footer's valley
      valley: { Read: ReadValley },
    },
    // What lies on the film once it is over: { AtEnd }, given what src/components/talks/next/README.md says. More of them
    // are in the playground (next-hush): the next talk's face as a moon, the page's own before `dawn`, and a small picture beside its title
    end: {
      // Nothing: its picture again, with its sign to play. The page's own before the moon
      still: { AtEnd: null },
    },
    // What comes after a talk, at its page's end: { Next }, given what src/components/talks/next/README.md says
    next: {
      // The three as rows, on a laptop as three pictures, each a link to its page. The page's own before `opens`
      // Small rows that open where they stand. The page's own before the list's cards
      opens: { Next: NextOpens },
      rows: { Next: NextRows },
      // Its subject as a mala through the years, each talk a bead, pulled by a finger
      thread: { Next: NextThread },
      // Three tall windows of film: the one that is touched opens to the whole picture, the others step back into dusk
      light: { Next: NextLight },
      // One film, large, and why; a part of a longer talk shows its place in it
      onward: { Next: NextOnward },
      // Questions that other talks answer; the film of the one pressed is beside them, or unfolds under it
      asked: { Next: NextAsked },
    },
  },
  // An article's text (article/ArticlePart.jsx says what each is given)
  article: {
    // How the first paragraph begins: { Start } (article/start/StartPart.jsx)
    start: {
      // The first few words in clay over a faint wash of gold
      petal: { Start: StartPetal },
      // The large letter stands in the margin, and the text keeps its edge. In a narrow window the paragraph steps aside for it
      margin: { Start: StartMargin },
      // The first letter painted with the brush of our icons, in clay with a little gold
      painted: { Start: StartPainted },
      // The first words in small spaced capitals; in Hindi, which has none, in red ink
      capitals: { Start: StartCapitals },
      // It begins large, and each word is a little calmer than the one before, until it is the text
      calm: { Start: StartCalm },
      // A small painted flower before the first word, as Indian manuscripts have
      flower: { Start: StartFlower },
    },
    // A sentence set apart from the text: { Quote }
    quote: {
      // A pair of brush marks at the left with a fine stroke of ochre beside the words
      folio: { Quote: QuoteFolio },
      // The words centred below a pair of clay quotation marks between two gold strokes
      petal: { Quote: QuotePetal },
      // A sun in watercolour rises over the mountains below the words
      mist: { Quote: QuoteMist },
      // The words in cream on indigo, with touches of gold at the edges of the brush
      indigo: { Quote: QuoteIndigo },
      // One solid white stroke, as the character for “one” is written: heavy at both ends, slender between them
      waist: { Quote: QuoteWaist },
      // One solid white stroke that begins as thin as the brush’s tip, swells under the words and leaves in a sharp, lifted point
      leaf: { Quote: QuoteLeaf },
      // One heavy, round touch of the brush, lifted away at the upper right, with the words in its middle
      drop: { Quote: QuoteDrop },
      // A very large quotation mark in dry brush, pale; the first words lie on its foot
      mark: { Quote: QuoteMark },
      // The same as one single drop, very large, with a long tail swung up to the right
      'mark-one': { Quote: QuoteMarkOne },
      // One that opens at the upper left, and its partner that closes at the lower right
      'mark-both': { Quote: QuoteMarkBoth },
      // Two slender strokes in pale gold, drawn up in one long breath
      'mark-gold': { Quote: QuoteMarkGold },
      // In white, as the page’s own brush, and so large that the whole quotation lies on it
      'mark-white': { Quote: QuoteMarkWhite },
      // One turn of the brush: a single drop whose tail goes over like a wave and runs dry above the first words
      'mark-turn': { Quote: QuoteMarkTurn },
      // One long upright stroke beside the words, as long as they are: its ink runs out on the way down
      upright: { Quote: QuoteUpright },
      // The words on a pale wash. The brush goes there and back, as often as they need, with gold where it went twice
      wash: { Quote: QuoteWash },
      // One dark sweep of a very broad brush, with the words in the colour of the paper on it
      night: { Quote: QuoteNight },
      // As a small book has it: no larger than the text, set in from both edges, in clay. The one an article opens with stands small, at the right
      'set-in': { Quote: QuoteSetIn },
      // Large, in clay, in the middle, with a wide rest round it; a short stroke of the brush closes it
      clay: { Quote: QuoteClay },
      // It begins in the margin and goes over the text’s edge: large, in clay, with nothing drawn
      margin: { Quote: QuoteMargin },
    },
    terms: {
      // Clay letters between two ochre marks
      clay: {},
      // The word in deep violet between clay marks
      violet: {},
    },
    // Words in slanted letters, and links: { Underline }
    underline: {
      // The site’s brush line, in clay: drawn once as one comes to the words, and there from the start under a link. The words stay upright
      brush: { Underline: Underlined },
    },
    // How the page begins, in the page's sheets
    head: {
      // The title centred over a photograph that melts into the paper
      petal: {},
      // One stands in the place first: the photo as wide as the page, its foot gone into the paper, and the title under it: article/land/head-land.css
      land: {},
      // The title at the text’s edge; its subject and its day in the margin beside it: article/margin/head-margin.css
      margin: {},
      // The title low at the left, beside an upright photo, with a stroke of ochre under each of its lines. A wide photo stands under it: article/marked/head-marked.css
      marked: { Over: TitleMarks },
    },
    // How the page ends: article/land/end-land.css
    end: {
      // The blessing under a lotus in a pool of light
      petal: { End: PetalEnd },
      // The place it began in once more, pale and low, under the blessing and the name. After a portrait there is an empty horizon at dusk
      land: {},
      // As one lesson more: a long stroke, the blessing in the margin, and the name at the text’s edge: article/margin/end-margin.css
      margin: {},
      // As a letter: the blessing at the left, the name large at the right in clay, and one long stroke of the brush drawn slowly under it: article/letter/
      letter: { End: LetterEnd },
      // The blessing is written from left to right, and the pen goes on in a fine gold line that thins away until it is the name: article/light/
      line: { End: LineEnd },
      // A soft light rises in the paper behind the blessing and the name, in the middle, and stays, very faint
      lamp: { End: LampEnd },
      // The paper grows lighter across the whole page, with a little rose under it, and the last words are breathed into it one after another
      dawn: { End: DawnEnd },
    },
    // The names in the text: article/headings-run-in.css, headings-numbered.css
    headings: {
      // The first words of their paragraph, in clay. Over a list a name keeps its line. Where an article has two kinds of headings, only the smaller ones change
      'run-in': {},
      // As the chapters of a small book: a number, a little white and the name, in the middle, with much white over them. A single heading has no number
      numbered: {},
      // All of them in the middle, with a wide rest before each: article/land/headings-centred.css
      centred: {},
    },
    // Between two parts of the text: { Between }, given { drawn, nth, isSmall } (article/Between.jsx)
    between: {
      // One short stroke of the brush, painted on as one comes to it
      stroke: { Between: BetweenStroke },
      // Three touches of the brush, side by side: the lightest
      touches: { Between: BetweenTouches },
      // One long, pale stroke from edge to edge of the text
      horizon: { Between: BetweenHorizon },
      // Beads of a mala, one more at each part: one after the first, ten before the last of a long article
      beads: { Between: BetweenBeads },
      // A flame between two strokes before a part, and the flame alone before a smaller one
      lamp: { Between: BetweenLamp },
      // The site’s dry stroke, but every second one goes the other way, from right to left
      'dry-alternating': { Between: BetweenDryAlternating },
      // An open round in dark ink, made in one breath
      round: { Between: BetweenRound },
      // Two strokes: a short, heavy one in dark ink, and under it a long, light one in gold
      two: { Between: BetweenPair },
      // A leaf of the bilva, which is laid before Shiva: three leaflets, each one touch of the brush
      bilva: { Between: BetweenBilva },
      // The young moon in one stroke of ochre, and a breath of cloud under it
      moon: { Between: BetweenMoon },
      // The Himalayas as one line of clay, heavy as it comes down from the peak and dry where it runs out
      mountains: { Between: BetweenMountains },
      // A wave in two strokes of dark ink: one rises and turns over, a drier one runs on under it
      wave: { Between: BetweenWave },
      // A long, thin stroke in the margin, beside the name of a large part. An article with one kind of headings has none where those stand in the margin
      margin: { Between: BetweenMargin },
    },
    bullets: {
      // A drop of ochre in an open circle of clay
      petal: {},
    },
    numbers: {
      // Each figure in cream on a small clay print
      petal: {},
    },
    // The text's letters: article/letters-book.css, letters-airy.css
    letters: {
      // As a small book is set: the serif, larger still, in lines of some 55 letters. No gap between paragraphs, but the first line of each set in
      book: {},
      // The site’s sans, a little smaller, in shorter lines with more light between them; what stands before a line of a list is outside the text’s edge: article/letters-airy.css
      airy: {},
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
    // A hand-drawn asterisk next to the label, in ink or pressed into clay
    brush: [RelatedSheet, { tagMark: 'brush-star' }],
    clay: [RelatedSheet, { tagMark: 'print-star' }],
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
    // A petal opens into a tiny lotus beside the labels, with a faint brush stroke between steps.
    petals: [ProcessQuiet, { variant: 'petals' }],
    // Small open beads on a slender thread, with a single dab of clay at the end.
    beads: [ProcessQuiet, { variant: 'beads' }],
    // The step labels lead the eye across the mountains. No drawings or thread.
    words: [ProcessQuiet, { variant: 'words' }],
    // The line with a dot at each step and a small flame at the last
    'dots-and-flame': [ProcessLine, { ground: true, drawings: undefined }],
    // A seed opening into a lotus along the line: Mahashivratri's own
    brush: [ProcessLine, { ground: true, drawings: 'seed-to-lotus' }],
    // Four clay prints for intent, review, confirmation and participation
    clay: [ProcessLine, { ground: true, drawings: undefined, markers: STAMPS }],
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
  // The words of Seva's first screen: { Words }, given what src/sections/AmongHero/FirstWords.jsx says. The photograph is the same in all of them
  amonghero: {
    // As the program pages have it: the title beside her face, what seva is in gold under it, and the words come into focus one after another
    gold: [AmongHero, { Words: WordsGold }],
    // All of it low, along one long brush stroke, so that the photograph is free. The title lights up as the stroke is drawn under it
    foot: [AmongHero, { Words: WordsFoot }],
    // As the page had it at first: the small name, the title, the line and the button one under another, low at the left. Nothing moves as it opens
    low: [AmongHero, { Words: WordsLow }],
  },
  scenesheet: {
    // Three friends hold each other behind misted glass, and on the mist the old patterns are written, as with a finger. As you scroll down, the mist clears round one after another, then everywhere, and you see them smile. It clears once: when you scroll back up, all stays clear. There is nothing to press
    misted: [SceneMisted],
  },
  roles: {
    // Each open role is a card, and over the cards there is a button for each department. Press a card: it grows into a sheet of paper that tells all of the role, with Apply always in view
    cards: [RolesCards],
    // A quiet list of the open roles, department by department. Press a line, and the role opens right where it stands
    lines: [RolesLines],
    // The open roles are cards at the left, and beside them lies a leaf of paper with the chosen one, its requirements and Apply. Press another card, and the leaf turns to that role
    leaf: [RolesLeaf],
  },
  closing: {
    // Gurudev's words large under the lit flame (word); the invitation on a sheet lit from its head
    // (card); along one long stroke of the brush (horizon); tiles on the paper; two voices facing
    word: [ClosingWord],
    card: [ClosingCard],
    horizon: [ClosingHorizon],
    tiles: [ClosingTiles],
    facing: [ClosingFacing],
    // A large line among a few of the page's photographs. Seva's own; it needs them
    among: [ClosingAmong],
  },
};
