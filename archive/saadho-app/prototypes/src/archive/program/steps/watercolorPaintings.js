/* The two paintings of the archived StepsDusk, by name: each is a band where one surface of the
   page turns into another. The WebP files are plain files, graded to the two surfaces each joins;
   never edit them by hand.

   top, foot: the surface the painting begins and ends on (tokens), which the band shows until
              the painting has loaded
   focus:     where a band too wide or too narrow for the painting cuts it (object-position):
              toward its hills, away from its flat ends */
import duskRidges from './watercolor/dusk-ridges.webp';
import skyMist from './watercolor/sky-mist.webp';

export const PAINTINGS = {
  // Golden ridges at dusk, darkening into the night
  'dusk-ridges': { src: duskRidges, top: '--paper', foot: '--bark', focus: '50% 15%' },
  // The night lifting into a sky of warm, sunlit cloud, and on into the paper
  'sky-mist': { src: skyMist, top: '--bark', foot: '--paper', focus: '50% 55%' },
};
