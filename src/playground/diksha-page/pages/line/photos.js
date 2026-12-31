import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/{gurudev-silent-wide,satsang-hero,sangha-bow,folded-hands-close,offering-hand,garden-satsang}.jpg',
    '/assets/photos/seva/{sadhana-still,seva-circle,seva-tree,seva-serving}.jpg',
    '/assets/photos/glimpses/swayambhu.jpg',
    '/assets/paintings/linga-no-ring.webp',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A picture of the page by its name in assets/images.yaml, as <Photo> takes it. `position` frames it as this page does.
 * On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
export function photoOf(name, position) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, ...about, ...(position && { position }) };
}
