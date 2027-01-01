import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';
import first from './first.webp';

const FILES = import.meta.glob(
  ['/assets/photos/{garden-satsang,sangha-bow}.jpg', '/assets/photos/seva/seva-garden.jpg', '/assets/paintings/{shiva-shakti-face,misty-mountains,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A picture by its name in assets/images.yaml, a painting with its focus as { x, y }. On the site a section's `read` hands it over in several widths; the
 * playground has the one file.
 */
export function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}

/** The first screen: `seva-garden`, its left three quarters, so that he stands in the middle, over the words. */
export const FIRST = { ...picture('seva-garden'), src: first.src ?? first, width: 1850, height: 1600, position: '50% 30%', positionNarrow: '49% 30%' };

/**
 * The photograph that opens, and THE PLACE OF HIS EYES in it: to put another photograph in, change these three lines and nothing else.
 *
 * eyes: the point between his eyes, across and down, as shares of the picture (0 to 1)
 * face: how wide his face is, from cheek to cheek, as a share of the picture's width: how near it is shown follows from it
 *
 * Both hold for laptop and phone; where on the screen the eyes come to lie, and how large, is there for each in seen-gaze.css (its first lines).
 * Wanted: Gurudev looking straight at the visitor. Here he smiles at those who sit before him.
 */
export const GAZE = {
  photo: picture('garden-satsang'),
  eyes: { x: 0.5875, y: 0.3425 },
  face: 0.113,
};
