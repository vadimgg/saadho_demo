/*
  Every photo the prototype uses, in one place, and the paintings a page is set over.
  Originals live in ../assests. Web-sized copies (made with ImageMagick) live in
  src/photos and are imported, so Vite fingerprints and serves them efficiently.
  When `src` is null, a labelled placeholder shows where the photo goes.
*/
import gurudevMic from './photos/gurudev-mic.jpg';
import gardenNamaste from './photos/garden-namaste.jpg';
import seekersField from './photos/seekers-field.jpg';
import foldedHands from './photos/folded-hands.jpg';
import gardenWalk from './photos/garden-walk.jpg';
import readingRoom from './photos/reading-room.jpg';
import sevaMoment from './photos/seva-moment.jpg';
import lampDesk from './photos/lamp-desk.jpg';
import offering from './photos/offering.jpg';
import ashramShrine from './photos/ashram-shrine.jpg';
import sanghaPainting from './photos/sangha-painting.jpg';
import sevaGift from './photos/seva-gift.jpg';
import ashramAbove from './photos/ashram-above.jpg';
import navPrograms from './photos/nav-sadhana.jpg';
import navTeachings from './photos/nav-wisdom.jpg';
import sampleAvatar from './photos/sample-avatar.jpg';
import abhishekamHero from './photos/abhishekam-night.jpg';
import glimpseAbhishekam from './photos/glimpses/abhishekam.jpg';
import glimpseOffering from './photos/glimpses/offering.jpg';
import glimpseGarlanded from './photos/glimpses/garlanded-linga.jpg';
import glimpseBliss from './photos/glimpses/bliss.jpg';
import glimpseSwayambhu from './photos/glimpses/swayambhu.jpg';
import glimpseSeekers from './photos/glimpses/with-seekers.jpg';
import flowAbhishekam from './photos/flow/abhishekam.jpg';
import flowYajna from './photos/flow/yajna.jpg';
import flowSatsang from './photos/flow/satsang.png';
import flowKirtan from './photos/flow/kirtan.jpg';
import flowDhyan from './photos/flow/dhyan.jpg';
import flowPrasadam from './photos/flow/prasadam.jpg';
import flowAwakening from './photos/flow/awakening.jpg';
import innerPreparation from './photos/inner-preparation.jpg';
import flowCelebration from './photos/flow/celebration.jpg';
import lingaGlow from './paintings/linga-glow.png';
import lingaGlowDusk from './paintings/linga-glow-dusk.png';
import lingaGlowViolet from './paintings/linga-glow-violet.png';
import lingaHalo from './paintings/linga-halo.svg';
import ardhanarishvara from './paintings/ardhanarishvara.png';
import tripundraMist from './paintings/tripundra-mist.png';
import tripundraMistDusk from './paintings/tripundra-mist-dusk.png';
import nightFlowAbhishekam from './paintings/night-flow/abhishekam.webp';
import nightFlowYagya from './paintings/night-flow/yagya.webp';
import nightFlowSatsang from './paintings/night-flow/satsang.webp';
import nightFlowKirtan from './paintings/night-flow/kirtan.webp';
import nightFlowDhyan from './paintings/night-flow/dhyan.webp';
import nightFlowPrasadam from './paintings/night-flow/prasadam.webp';
import nightFlowSunrise from './paintings/night-flow/sunrise.webp';
import nightFlowDaybreak from './paintings/night-flow/daybreak.webp';
import nightFlowDaybreakSunrise from './paintings/night-flow/daybreak-sunrise.webp';
import graceOfShivaDawn from './paintings/grace-of-shiva/dawn.webp';
import nightFlowDaybreakWide from './paintings/night-flow/daybreak-wide.webp';
import graceOfShivaDawnWide from './paintings/grace-of-shiva/dawn-wide.webp';
import mistyMountains from './paintings/process/misty-mountains.webp';
import goldInnerPeace from './paintings/gold-icons/inner-peace.svg';
import goldFocus from './paintings/gold-icons/focus.svg';
import goldHarmony from './paintings/gold-icons/harmony-alignment.svg';
import goldReleaseKarma from './paintings/gold-icons/release-karmic-layers.svg';
import goldDevotion from './paintings/gold-icons/devotion.svg';
import goldSattvicFoods from './paintings/gold-icons/sattvic-foods.svg';
import goldRestfulSleep from './paintings/gold-icons/restful-sleep.svg';
import markMoonOverWaves from './paintings/gold-marks/moon-over-waves.svg?raw';
import markMoonOverWavesInk from './paintings/gold-marks/moon-over-waves-ink.svg?raw';
import markTripundraBindu from './paintings/gold-marks/tripundra-bindu.svg?raw';
import markTripundraBinduInk from './paintings/gold-marks/tripundra-bindu-ink.svg?raw';
import markFlameTwo from './paintings/gold-marks/flame-two-tongues.svg?raw';
import markFlameTwoInk from './paintings/gold-marks/flame-two-tongues-ink.svg?raw';
import markFlameThree from './paintings/gold-marks/flame-three-tongues.svg?raw';
import markFlameThreeInk from './paintings/gold-marks/flame-three-tongues-ink.svg?raw';
import markRudrakshaTassel from './paintings/gold-marks/rudraksha-tassel.svg?raw';
import markRudrakshaTasselInk from './paintings/gold-marks/rudraksha-tassel-ink.svg?raw';
import markRudrakshaFaces from './paintings/gold-marks/rudraksha-faces.svg?raw';
import markRudrakshaFacesInk from './paintings/gold-marks/rudraksha-faces-ink.svg?raw';

/**
 * A stand-in profile photo for previewing a signed-in person with a picture (?avatar=photo).
 * From assests/33e1a54f… (the seeker in the middle), cropped to her face, 160px square.
 */
export const SAMPLE_AVATAR = sampleAvatar;

export const PHOTOS = {
  // From assests/6-1949-cad0a6b3.jpg (served as-is; it's the first thing people see).
  // The opening: on the right, dissolving into the air, framed on Gurudev
  satsangHero: {
    src: '/6-1949-cad0a6b3.jpg',
    alt: 'Gurudev Sri Anish speaking in an outdoor Satsang, seekers listening',
    position: '24% 22%',
  },
  // From assests/6-4495-d6100073.jpg (the transmission: Gurudev at the microphone by the window)
  transmission: {
    src: gurudevMic,
    alt: 'Gurudev Sri Anish speaking into the microphone in a live Satsang, eyes closed, window light',
    position: '100% 30%',
  },
  // From the media library's program-glimpses-abhishekam-fa9f7f46.jpg (1600×1067, as supplied).
  // The Maha-abhishekam, close: Gurudev left of centre bent over the Shivalinga, the copper kalash
  // above it, seekers behind. On laptops, where it fills the width, he stands left of the words and
  // the kalash right of them; on phones, where it fills the height, the frame is slid left (39%) so
  // his face fills the top and the kalash stays at the edge
  abhishekam: {
    src: abhishekamHero,
    alt: 'Gurudev Sri Anish at the Maha-abhishekam, bent over the Shivalinga, a copper kalash pouring above it',
    position: '50% 0%',
    positionNarrow: '39% 0%',
    // Slid up a little (7% of the screen), so his face stands clear above the words
    lift: 0.07,
    // On a phone, slid up more (10%): his face fills the top of the screen, a little room left above his head
    liftNarrow: 0.1,
  },
  // The transmission's steps, one held scene each (the first, listening, is in src/archive)
  // From assests/6-7489-71decf61.jpg (receiving)
  receiving: {
    src: foldedHands,
    alt: 'Gurudev with folded hands and eyes closed',
    position: '58% 30%',
  },
  // From assests/6-4407-a2468e21.jpg (transformation)
  transformation: {
    src: gardenWalk,
    alt: 'Gurudev walking among seekers in the green of the ashram garden',
    position: '40% 34%',
  },
  // From assests/6-9481-8ca2c548.jpg (Live Satsangs: held beside the words, open to the right edge)
  liveSatsang: {
    src: gardenNamaste,
    alt: 'Gurudev greeting seekers with folded hands in the ashram garden',
    position: '42% 34%',
  },
  // Satsang is for…: one photo for each person it is for, then everyone
  // From assests/media-and-publishing-20b79afe.jpg
  student: {
    src: readingRoom,
    alt: 'A quiet reading room at the ashram: an open book on a stand, lit by a lamp',
    position: '42% 62%',
  },
  // From assests/moment-8509-d6b46a32.jpg
  parent: {
    src: sevaMoment,
    alt: 'A girl from the village looking up as a seeker hands her a gift, a mother with her child behind',
    position: '60% 36%',
  },
  // From assests/6-9495-ef173563.jpg
  professional: {
    src: lampDesk,
    alt: 'A lamp-lit desk at the ashram, with photographs of Gurudev and his books',
    position: '46% 44%',
  },
  // From assests/6-9347-b652edae.jpg
  uncertain: {
    src: offering,
    alt: 'A seeker tying offerings of red thread and bells to a tree at the ashram',
    position: '56% 36%',
  },
  // From saadho-animations/assests/saadho-ashram-328192d1.jpg
  sadhak: {
    src: ashramShrine,
    alt: 'The shrine at the ashram, garlanded with marigolds, before the Satsang hall',
    position: '50% 56%',
  },
  // From assests/33e1a54f… (everyone)
  everyone: {
    src: seekersField,
    alt: 'Three seekers smiling together in a green field',
    position: '56% 34%',
  },
  // Beside the voices: moments of the ashram's life
  // From assests/sangha-gallery-g2-af2fb45c.jpg
  sangha: {
    src: sanghaPainting,
    alt: 'Seekers at the ashram, side by side on a bright rug, painting long white cloths together',
    position: '32% 50%',
  },
  // From assests/hero-8507-b0dc5612.jpg
  seva: {
    src: sevaGift,
    alt: 'A girl from the village, smiling, holding a gift from the Sangha',
    position: '40% 36%',
  },
  // From saadho-animations/assests/ashram-0e470cc8.jpg
  ashram: {
    src: ashramAbove,
    alt: 'The Satsang hall of the ashram, seen from above among the trees',
    position: '52% 55%',
  },
  // From assests/6-7489-71decf61.jpg (the invitation to join: a welcome)
  join: {
    src: foldedHands,
    alt: 'Gurudev with folded hands and eyes closed, in greeting',
    position: '62% 40%',
    focus: '56% 34%',
  },
  // The Sacred Flow of the night: one photograph for each moment (square, 768px), from the
  // Mahashivratri page on saadho.org, placeholders until the CMS sends the night's own
  flowAbhishekam: { src: flowAbhishekam, alt: 'Gurudev pouring the abhishekam from a copper kalash over the Shivalinga', width: 768, height: 768 },
  flowYajna: { src: flowYajna, alt: 'Gurudev making an offering into the sacred fire at night', width: 768, height: 768 },
  flowSatsang: { src: flowSatsang, alt: 'Gurudev speaking in satsang', width: 768, height: 768 },
  flowKirtan: { src: flowKirtan, alt: 'A singer in a mustard shawl leading kirtan, eyes closed, with musicians behind her', width: 768, height: 768 },
  flowDhyan: { src: flowDhyan, alt: 'Gurudev in deep meditation', width: 768, height: 768 },
  flowPrasadam: { src: flowPrasadam, alt: 'Sadhaks seated in a row under the trees, sharing prasadam', width: 768, height: 768 },
  flowCelebration: { src: flowCelebration, alt: 'Sadhaks dancing in celebration in the decorated hall', width: 768, height: 768 },
  innerPreparation: { src: innerPreparation, alt: 'Gurudev Sri Anish seated in meditation, eyes closed, wrapped in a brown shawl, trees in soft light behind him', width: 1200, height: 800, position: '45% 50%' },
  flowAwakening: { src: flowAwakening, alt: 'The Sangha at first light, the night complete', width: 768, height: 768 },
  // Prototype: glimpses of past Mahashivratri nights, placeholders until the CMS sends the
  // night's own (from assests/gurudev, long edge 1600px at most). Each with its size, so a
  // gallery holds its shape while it loads and lays mixed shapes without cropping them.
  // From 6-9950-08ae4a4b.jpg (also the hero's source; sangha-moment-9950 is the same frame)
  glimpseAbhishekam: {
    src: glimpseAbhishekam,
    alt: 'Gurudev at the Maha-abhishekam, a copper kalash pouring onto the Shivalinga, seekers standing in prayer behind',
    position: '40% 40%',
    width: 1600,
    height: 1067,
  },
  // From 6-0032-cc51506c.jpg
  glimpseOffering: {
    src: glimpseOffering,
    alt: 'A hand letting an offering fall like golden dust onto the Shivalinga and its silver serpent, lit in the dark',
    position: '60% 50%',
    width: 1067,
    height: 1600,
  },
  // From 6-9573-1973dbf0.jpg
  glimpseGarlanded: {
    src: glimpseGarlanded,
    alt: 'The Shivalinga garlanded in marigolds and rudraksha, the tripundra on the stone, a kalash dripping above and a lamp burning before it',
    position: '58% 50%',
    width: 1600,
    height: 1067,
  },
  // From gurudev-bliss-9f7158b9.jpg
  glimpseBliss: {
    src: glimpseBliss,
    alt: 'Gurudev with his eyes closed and head tilted back, one hand raised, lost in the moment',
    position: '44% 30%',
    width: 900,
    height: 675,
  },
  // From swayambhu-shiva-temple-9570ba04.jpg
  glimpseSwayambhu: {
    src: glimpseSwayambhu,
    alt: 'The Swayambhu Shivalinga in the ashram temple, covered in turmeric and flowers, clay lamps burning around it',
    position: '50% 55%',
    width: 1200,
    height: 1500,
  },
  // From gurudev-with-seekers-a269f229.jpg
  glimpseSeekers: {
    src: glimpseSeekers,
    alt: 'Gurudev smiling, seated among seekers in the ashram garden',
    position: '48% 36%',
    width: 900,
    height: 601,
  },
};

/**
 * The photo of each header section that has a panel, resting on the right of it (a wide
 * band), keyed like the section. A section without pages is a plain link and needs none.
 * position: how the photo is framed in that band.
 * focus: where colour starts to bloom within the band (the person's face).
 */
export const NAV_PHOTOS = {
  // 6-7489
  programs: { src: navPrograms, alt: 'Gurudev with folded hands, eyes closed', position: '50% 30%', focus: '56% 45%' },
  // media-and-publishing
  teachings: { src: navTeachings, alt: 'Books by Gurudev, an open book on a stand, lamp light', position: '40% 65%', focus: '50% 60%' },
};

/**
 * Paintings a passage or a step may be set over (its `backdrop`): decorative, so no alt. Each
 * has its subject at its centre, or where its `focus` says (`x% y%` of the painting).
 */
export const PAINTINGS = {
  // Prototype: a Shivalinga glowing in the dark, in watercolour, its halo and the gold at its
  // foot (src/paintings/linga-glow.png, 1671×941). A PNG to judge on the page before it is
  // drawn as an SVG
  lingaGlow: { src: lingaGlow },
  // Prototype: the same Shivalinga for the Dusk theme, in watercolour on a slate night: a warm
  // mist around it, its ring of gold and the lamp-lit stone (src/paintings/linga-glow-dusk.png,
  // 1376×768). Painted to lingaGlow's composition, its subject centred at about the same size,
  // so it takes its place under that theme (src/study/study.js THEME_PAINTINGS)
  lingaGlowDusk: { src: lingaGlowDusk },
  // The same Shivalinga repainted on Mahashivratri's violet night: its ring of gold, the gold
  // mist at its foot and a plum sky all round (src/paintings/linga-glow-violet.png, 1679×937,
  // from ../assests/paintings/mahashivratri). This page's own painting, under its own key so
  // the shrine and theme studies, which find the Shivalinga by lingaGlow's src, leave it alone.
  // Its subject sits a little below centre, halo to foot
  lingaGlowViolet: { src: lingaGlowViolet, focus: '50% 53.5%' },
  // A Shivalinga on paper, in watercolour: its thin ring of gold, the three bands and the
  // sindoor, the gold pool at its foot, with its paper all round to fade into the page's
  // (src/paintings/linga-halo.svg, a vector trace of the painting). `blank` is its paper above
  // and below its subject as shares of its height, which the close takes back (ProgramClosing)
  lingaHalo: { src: lingaHalo, width: 1612, height: 976, blank: { top: 0.215, bottom: 0.157 } },
  // Prototype: Ardhanarishvara, Shiva and Shakti as one figure, in watercolour: his half in
  // blue-grey night mist under the crescent moon, hers in warm orange light, a fine ring of
  // halo round their head and clouds all about, on a slate night
  // (src/paintings/ardhanarishvara.png, 1672×941, from ../assests/paintings). A study in the
  // Shivalinga's place (src/study/study.js SHRINES). Its subject, halo to chin, is high in
  // the painting, the figure's flowing hair and the clouds below it
  ardhanarishvara: { src: ardhanarishvara, focus: '50% 35.5%' },
  // Prototype: the tripundra, Shiva's three bands of ash with the bindu, glowing gold in a
  // smoky brown mist over dark clouds (src/paintings/tripundra-mist.png, 1672×941). Its
  // subject is high in the painting, the clouds below it; its edges are the night's dark.
  // A PNG to judge on the page before it is drawn as an SVG
  tripundraMist: { src: tripundraMist, focus: '50% 22.8%' },
  // Prototype: the same tripundra for the Dusk theme, glowing gold through dark slate storm
  // clouds (src/paintings/tripundra-mist-dusk.png, 1672×941). Painted to tripundraMist's
  // composition, its subject at the same place and size and its edges the slate night, so it
  // takes that one's place under that theme (src/study/study.js THEME_PAINTINGS)
  tripundraMistDusk: { src: tripundraMistDusk, focus: '50% 22.9%' },
  // The night's scenes, one under each moment of Mahashivratri's flow (its scenes study):
  // each a small subject low and to the right, glowing in violet mist, the left third empty
  // night, its edges the section's deepest night (ref/paintings/mahashivratri/night-flow-*,
  // the prompts and every version; originals in ../assests/paintings/mahashivratri, web
  // copies made with ImageMagick at 1672×941). The Shivalinga, a golden stream falling onto it
  nightFlowAbhishekam: { src: nightFlowAbhishekam, focus: '62% 55%' },
  // The fire altar, a calm flame and its smoke
  nightFlowYagya: { src: nightFlowYagya, focus: '66% 56%' },
  // Gurudev in a pool of gold light, the Sangha seated round him
  nightFlowSatsang: { src: nightFlowSatsang, focus: '72% 50%' },
  // A circle of seekers, a drum lit in its middle, the chant rising as warm mist
  nightFlowKirtan: { src: nightFlowKirtan, focus: '71% 53%' },
  // One figure in meditation, in a soft amber glow: the quietest
  nightFlowDhyan: { src: nightFlowDhyan, focus: '69% 56%' },
  // Bowls of glowing prasadam, steam rising
  nightFlowPrasadam: { src: nightFlowPrasadam, focus: '68% 56%' },
  // Prototype: the sunrise and the night's end apart, for the study that lays them as two
  // (src/study/study.js, ?daybreak=apart): first light in a fold of the mountains, the
  // culmination's own scene; and the daybreak below it, the dark at its top, clouds of plum and
  // apricot, the dawn's warm paper (--paper-dawn) at its foot, edge to edge (1672×941)
  nightFlowSunrise: { src: nightFlowSunrise, focus: '69% 57%' },
  nightFlowDaybreak: { src: nightFlowDaybreak },
  // Prototype: the earlier daybreak, 16:9, for the study (src/study/study.js,
  // ?daybreak=together): the sunrise and the night's end in one painting: the night at its top,
  // the sun in a fold of the mountains, the clouds below it dissolving into the dawn's paper
  // (1672×941), so the night runs out through it into the poem. Framed on its sun where a
  // phone shows only part of its width
  nightFlowDaybreakSunrise: { src: nightFlowDaybreakSunrise, focus: '73% 51%' },
  // Prototype: the poem's first ground, for the study's earlier daybreaks (src/study/study.js):
  // the dawn's warm paper, the mountains in rose and lilac along its foot,
  // the sun just risen between them (src/paintings/grace-of-shiva/dawn.webp, 1672×941; ref
  // and original as the night's scenes)
  graceOfShivaDawn: { src: graceOfShivaDawn },
  // The daybreak and the poem's dawn painted wide (2172×724, 3:1), the page's: a large screen
  // shows more of each and crops less: the night over a valley, the sun on its horizon, the clouds below
  // dissolving into the dawn's paper; and under the poem, the sun risen higher over misted
  // mountains, its paper above and a pale cream below. Each framed on its sun, and each band
  // takes the painting's own shape on a wide screen (its size), so the two lie low on a laptop
  // rather than filling its height; the poem's sun also sets how much room the section keeps
  // under the words (Section's `foot`)
  nightFlowDaybreakWide: { src: nightFlowDaybreakWide, focus: '65% 49%', width: 2172, height: 724 },
  graceOfShivaDawnWide: { src: graceOfShivaDawnWide, focus: '52% 32%', width: 2172, height: 724 },
  // Prototype: the Himalaya in mist on cream paper, very pale: soft white snow peaks over
  // grey-blue ridges and clouds, the sky above them half the painting and the paper's own colour
  // (src/paintings/process/misty-mountains.webp, 1600×900, from
  // ../assests/paintings/misty-mountain-panorama.png). A quiet ground for the registration's
  // steps, along its foot; tried on the study (?process=path-misty, lent by src/study/study.js)
  mistyMountains: { src: mistyMountains, width: 1600, height: 900 },
};

/**
 * The client's icons brushed in gold and lit, traced as vectors (src/paintings/gold-icons, by
 * scripts/trace-gold-icons.py from ../assests/gold-icons/wellness-icons-lit.png): an item may be
 * drawn with one in place of its brush emblem (a list item's `gold`). In the amber of the
 * client's lit grid, the paint only, on transparency: its glow is the page's. Each is drawn on
 * one artboard, 6 : 5, centred across it and standing on one baseline, so a row of them lines
 * up. Decorative. (The same icons unlit, as painted on teal, are in the archive.)
 */
export const GOLD_ICONS = {
  // A meditating figure, hands joined, on the waves
  innerPeace: goldInnerPeace,
  // A circle and the point at its centre
  focus: goldFocus,
  // Stones balanced one on another
  harmony: goldHarmony,
  // A web coming apart into specks of gold
  releaseKarma: goldReleaseKarma,
  // Hands joined in prayer
  devotion: goldDevotion,
  // A bowl, leaves rising from it
  sattvicFoods: goldSattvicFoods,
  // A crescent moon and a star over the waves
  restfulSleep: goldRestfulSleep,
};

/**
 * The client's marks brushed in gold leaf on a dark ground, traced as vectors
 * (src/paintings/gold-marks, by scripts/trace-gold-marks.py from ../assests/gold-marks): a mark
 * to set under a title, as the tripundra is under the poem's, and the markers the page's mark
 * sets draw in place of the brush's flame and bead (icons/markSets.js). Each in two forms:
 * `ink`, the paint as one shape in the colour of the words round it (a flame's in the
 * ornament's gold, as the brush's flame), and `gold`, the leaf in its own tones; both the paint
 * only, on transparency. Kept as markup (?raw), since Ornament lays them inline, by their names
 * here ('-gold' for the leaf), so the ink takes the page's colour and the parts are painted on
 * apart: a title mark's strokes and then its disc, a marker's strokes one by one. Decorative.
 */
export const GOLD_MARKS = {
  // A full moon (or the bindu) over two brushed waves, the logo's waves; 102 × 55
  'moon-over-waves': { ink: markMoonOverWavesInk, gold: markMoonOverWaves },
  // The tripundra as three long brushed bands, the middle one broken by the bindu; 90 × 57
  'tripundra-bindu': { ink: markTripundraBinduInk, gold: markTripundraBindu },
  // The markers, each in the brush marker's box (ornaments.js), its paint where the brush's is,
  // filling a little more of it (open brushed strokes weigh less than the brush's solid marks).
  // A tall flame of two brushed tongues, the smaller inside the curve of the larger; 10 × 14
  'flame-two-tongues': { ink: markFlameTwoInk, gold: markFlameTwo },
  // A flame of three nested tongues, in a paler, sepia leaf; 10 × 14
  'flame-three-tongues': { ink: markFlameThreeInk, gold: markFlameThree },
  // The rudraksha as a brushed ring, open at its top left, the box's width; the tassel of three
  // strokes under it hangs below the box, as a tassel hangs below a bead; 10 × 10
  'rudraksha-tassel': { ink: markRudrakshaTasselInk, gold: markRudrakshaTassel },
  // The rudraksha drawn as its faces (mukhi): four curved strokes making a sphere; 10 × 10
  'rudraksha-faces': { ink: markRudrakshaFacesInk, gold: markRudrakshaFaces },
};
