/* The watercolours of the mantra's painted design (MantraPainted), cut from the client's
   painting of the elements by scripts/build-element-paintings.py: ॐ's ring of gold, and each
   element by its form, as a syllable's `form` names it. They are bands of one column with no
   gap between them (room let in under each part), so laid one under the other they are the
   painting whole, a thread of gold running down it; never edit the WebP files by hand.

   Each carries its size (so its room is kept before it loads) and, as shares of its height,
   its heart (where its syllable is written, on the thread, and its paint blooms from; in the
   ring, ॐ) and where its caption stands, under its paint. */
import square from './paintings/square.webp';
import crescent from './paintings/crescent.webp';
import triangle from './paintings/triangle.webp';
import circle from './paintings/circle.webp';
import egg from './paintings/egg.webp';
import halo from './paintings/halo.webp';
import cut from './paintings/paintings.json';

const painting = (src, name) => ({ src, ...cut[name] });

export const ELEMENT_PAINTINGS = {
  // Earth: ochre peaks in a drift of mist, gold threads through them
  square: painting(square, 'square'),
  // Water: a slate-blue wave, curling at its head, drops about it
  crescent: painting(crescent, 'crescent'),
  // Fire: a lotus of flame, gold at its heart
  triangle: painting(triangle, 'triangle'),
  // Air: pale gold veils of wind
  circle: painting(circle, 'circle'),
  // Space: a violet galaxy, a gold orbit round it
  egg: painting(egg, 'egg'),
};

/** ॐ's ring of gold, with its orbits */
export const HALO_PAINTING = painting(halo, 'halo');
