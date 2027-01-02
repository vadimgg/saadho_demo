import faceLarge from '../../given/parts/moon/moon-face-large.webp';
import ash from './ash.webp';
import lit from './lit.avif';
import near from './near.webp';
import night from './night.avif';
import stars from './stars.webp';

const at = (file) => file.src ?? file;

/** One sky in one frame, hour for hour (paint/remains.py), and what it is drawn with. `moon`: its middle and half its width, as shares of the frame's width and height (`r`: of its width). */
export const SKY = {
  width: 1672,
  height: 1271,
  moon: { x: 0.5, y: 552 / 1271, r: 160 / 1672 },
  lit: at(lit),
  night: at(night),
  near: at(near),
  stars: at(stars),
};
/** The three strokes of ash, the moon's middle in the middle of them. `wide`: how wide their picture is, in widths of the moon. */
export const ASH = { src: at(ash), width: 1760, height: 860, wide: 1.76 };
/** The true face of the moon, and how much of the picture's half width is the moon. */
export const FACE = { src: at(faceLarge), disc: 0.47 };
