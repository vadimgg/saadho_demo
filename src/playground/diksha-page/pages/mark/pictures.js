import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';
import sepia from './shiva-sepia.webp';

const FILES = import.meta.glob(
  ['/assets/photos/{gurudev-folded-hands,satsang-hero}.jpg', '/assets/photos/sangha/tilak.jpg', '/assets/paintings/{misty-mountains,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/** A picture of the page by its name in assets/images.yaml, framed as this page does. On the site a section's `read` hands it over in several widths; the playground has the one file. */
export function pictureOf(name, framing) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, ...about, ...framing };
}

/** "Mystical Shiva in Sepia Mist", painted on brown, so it lies in this page's night as it is: the three lines are on him already, small, long before they are laid. */
export const SEPIA = { src: sepia.src, width: sepia.width, height: sepia.height, focus: { x: '52%', y: '38%' } };
