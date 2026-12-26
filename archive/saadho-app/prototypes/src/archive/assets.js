/* Prototype: pictures only designs in the archive draw, imported here so Vite fingerprints
   them as it does the site's (src/assets.js); the gallery's samples and the archived designs
   use them. Each is decorative unless it says otherwise. */
import portraitMic from './photos/portrait-mic.jpg';
import iconInnerPeace from './paintings/icons/inner-peace.svg';
import iconFocus from './paintings/icons/focus.svg';
import iconHarmony from './paintings/icons/harmony-alignment.svg';
import iconReleaseKarma from './paintings/icons/release-karmic-layers.svg';
import iconDevotion from './paintings/icons/devotion.svg';
import iconSattvicFoods from './paintings/icons/sattvic-foods.svg';
import iconRestfulSleep from './paintings/icons/restful-sleep.svg';
import tealInnerPeace from './paintings/gold-icons/inner-peace.svg';
import tealFocus from './paintings/gold-icons/focus.svg';
import tealHarmony from './paintings/gold-icons/harmony-alignment.svg';
import tealReleaseKarma from './paintings/gold-icons/release-karmic-layers.svg';
import tealDevotion from './paintings/gold-icons/devotion.svg';
import tealSattvicFoods from './paintings/gold-icons/sattvic-foods.svg';
import tealRestfulSleep from './paintings/gold-icons/restful-sleep.svg';
import tealClouds from './paintings/teal-clouds.webp';
import tealInk from './paintings/teal-ink.webp';

/** Gurudev speaking with his eyes closed (from assests/6-2184-235d4f7d.jpg), the photograph the
    folio passage opens with (program/prose/ProseFolio). Not decorative: it has its alt. */
export const LISTENING = {
  src: portraitMic,
  alt: 'Gurudev speaking into a microphone, eyes closed, wrapped in a shawl against a warm ochre wall',
  position: '50% 18%',
};

/** The client's icons in watercolour and gold, traced as vectors, each its figure in a glow of
    its own on transparency, in a square: a list item's `painting` (the carousel's `painted`) */
export const PAINTED_ICONS = {
  innerPeace: iconInnerPeace,
  focus: iconFocus,
  harmony: iconHarmony,
  releaseKarma: iconReleaseKarma,
  devotion: iconDevotion,
  sattvicFoods: iconSattvicFoods,
  restfulSleep: iconRestfulSleep,
};

/** The client's icons brushed in gold as painted on teal, unlit (paintings/gold-icons, by
    scripts/trace-gold-icons.py from ../assests/gold-icons): the paint alone, no glow, to sit on
    the teal ground they were painted on (the carousel's gold-on-teal designs). The site's
    GOLD_ICONS are the same icons lit, on the same artboard, so either set stands in for the other */
export const TEAL_GOLD_ICONS = {
  innerPeace: tealInnerPeace,
  focus: tealFocus,
  harmony: tealHarmony,
  releaseKarma: tealReleaseKarma,
  devotion: tealDevotion,
  sattvicFoods: tealSattvicFoods,
  restfulSleep: tealRestfulSleep,
};

/** Textures a section may be laid on in place of its flat colour (program/Section's `ground`),
    each seamless across, by scripts/build-ground.py from ../assests/grounds */
export const GROUNDS = {
  // The client's teal, clouded like wet paper, the ground the gold icons were painted on (1688×768)
  tealClouds,
  // The same, deepened to the ink teal of the client's mockup of the list and quieted, a still
  // dark for the words
  tealInk,
};
