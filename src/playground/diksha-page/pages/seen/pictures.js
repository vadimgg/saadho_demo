import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(['/assets/photos/garden-satsang.jpg', '/assets/photos/seva/seva-garden.jpg'], { eager: true, import: 'default' });
const ABOUT = parse(list);

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over in several widths; the playground has the one file. */
export function picture(name) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, ...about };
}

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
